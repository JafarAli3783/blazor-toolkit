using System.Linq;
using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit.Calendars.Internal;
using Syncfusion.Blazor.Toolkit.Tests.Base;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.PickerPopup
{
    /// <summary>
    /// Characterization of the picker popup surfaces before SfPopup integration (FEAT-0004 task 3).
    /// These tests describe current behavior and must keep passing after the integration.
    /// Waits use bUnit state waits, not fixed delays.
    /// </summary>
    public class PickerPopupCharacterizationTests : Syncfusion.Blazor.Toolkit.Tests.Popup.PopupJsMock
    {
        [Fact(Timeout = 10000, DisplayName = "Defaults - DatePicker, TimePicker and DateTimePicker popup defaults")]
        public void Defaults()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            Assert.False(dp.Instance.OpenOnFocus);
            Assert.False(dp.Instance.FullScreen);
            Assert.Equal(1000, dp.Instance.ZIndex);

            var tp = Render<SfTimePicker<DateTime?>>();
            Assert.False(tp.Instance.OpenOnFocus);
            Assert.False(tp.Instance.FullScreen);
            Assert.Equal(30, tp.Instance.Step);
            Assert.Equal(1000, tp.Instance.ZIndex);

            var dtp = Render<SfDateTimePicker<DateTime?>>();
            Assert.False(dtp.Instance.OpenOnFocus);
            Assert.Equal(30, dtp.Instance.Step);
            Assert.Equal(1000, dtp.Instance.ZIndex);
        }

        [Fact(Timeout = 10000, DisplayName = "Picker popups use placement-relative Distance=4 instead of a physical vertical gap")]
        public async Task PickerDesktopSurfacesRequestPlacementRelativeDistance()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-popup").Count == 1);
            AssertPickerDistance(dp.Instance.ID + "_popup");

            var tp = Render<SfTimePicker<DateTime?>>();
            await tp.InvokeAsync(() => tp.Instance.ShowPopupAsync());
            tp.WaitForState(() => tp.FindAll(".e-popup").Count == 1);
            AssertPickerDistance(tp.Instance.ID + "_popup");

            var dtp = Render<SfDateTimePicker<DateTime?>>();
            await dtp.InvokeAsync(() => dtp.Instance.ShowPopupAsync());
            dtp.WaitForState(() => dtp.FindAll(".e-popup").Count == 1);
            AssertPickerDistance(dtp.Instance.ID + "_popup");

            dtp.Find(".e-clock").Click();
            dtp.WaitForState(() => dtp.FindAll(".e-timepicker-sfpopup").Count == 1);
            AssertPickerDistance(dtp.Instance.ID + "_timepopup");
        }

        private void AssertPickerDistance(string popupId)
        {
            SetupCalendarInterop();
            JSRuntimeInvocation invocation = PopupModule.Invocations["position"]
                .Last(call => (string?)call.Arguments[0] == popupId);
            using JsonDocument request = JsonDocument.Parse((string)invocation.Arguments[2]!);
            Assert.Equal(4, request.RootElement.GetProperty("distance").GetDouble());
            Assert.Equal(0, request.RootElement.GetProperty("offsetY").GetDouble());
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Icon click opens the calendar surface and HidePopupAsync closes it")]
        public async Task DatePickerOpenAndCloseUpdatesStateAndDom()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");

            JSRuntimeInvocation popupFocus = JSInterop.Invocations.First(i => i.Identifier == "focusInitial");
            Assert.False(Assert.IsType<bool>(popupFocus.Arguments[2]));
            Assert.False(Assert.IsType<bool>(popupFocus.Arguments[3]));

            // Desktop: the SfPopup root is the single picker popup root (R15); the legacy holder is not rendered.
            Assert.Empty(dp.FindAll(".e-popup-holder"));
            var root = dp.Find("#" + dp.Instance.ID + "_popup");
            Assert.Equal("dialog", root.GetAttribute("role"));
            Assert.True(root.ClassList.Contains("e-popup-container"));
            Assert.NotNull(root.QuerySelector(":scope > .e-popup-content > div"));

            await dp.InvokeAsync(() => dp.Instance.HidePopupAsync());
            // The close is performed by datepicker.js (closePopup), which BUnit's loose JS interop does not run.
            Assert.Equal(new[] { "renderCalendar", "closePopup" }, PickerJsCalls());
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - repeated popup opens do not import the textbox script for calendar cells")]
        public async Task RepeatedPopupOpens_DoNotImportTextboxScriptForCalendarCells()
        {
            SetupCalendarInterop();
            var dp = Render<SfDatePicker<DateTime?>>();
            int textboxImportsBeforeOpen = TextboxModuleImportCount();

            for (int open = 0; open < 2; open++)
            {
                await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
                dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");
                Assert.Equal(textboxImportsBeforeOpen, TextboxModuleImportCount());

                await dp.InvokeAsync(() => dp.Instance.HidePopupAsync());
                await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
                dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "false");
                dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            }
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Calendar initialization is retried when its popup surface is unavailable")]
        public void DateTimePickerCalendarInitializationRetriesAfterUnavailableSurface()
        {
            BunitJSModuleInterop datePickerModule = JSInterop.SetupModule("./_content/Syncfusion.Blazor.Toolkit/scripts/datepicker.js");
            datePickerModule.Mode = JSRuntimeMode.Loose;
            datePickerModule.Setup<bool>("renderCalendar").SetResult(false);

            var dtp = Render<SfDateTimePicker<DateTime?>>();
            dtp.Find(".e-timeline-today").Click();
            dtp.WaitForState(() => PickerJsCalls().Contains("renderCalendar"));
            int callsBeforeRerender = PickerJsCalls().Count(id => id == "renderCalendar");

            dtp.RenderWithParameters(("Width", "320px"));

            Assert.Equal(callsBeforeRerender + 1, PickerJsCalls().Count(id => id == "renderCalendar"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - OnOpen cancellation leaves the surface and state closed")]
        public void DatePickerOpenCancellationKeepsStateClosed()
        {
            int openCount = 0;
            var dp = Render<SfDatePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnOpen, (PopupObjectArgs args) => { openCount++; args.Cancel = true; }));
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => openCount == 1);

            Assert.Equal("false", dp.Find("input").GetAttribute("aria-expanded"));
            Assert.Empty(dp.FindAll(".e-popup-holder .e-popup"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - OnOpen fires once per open and not again on re-render")]
        public void DatePickerOnOpenNoDuplicateOnRerender()
        {
            int openCount = 0;
            var dp = Render<SfDatePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnOpen, (PopupObjectArgs args) => openCount++));
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => openCount == 1);
            dp.RenderWithParameters(("Width", "320px"));

            Assert.Equal(1, openCount);
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - ShowPopupAsync opens and OnClose fires once after HidePopupAsync")]
        public async Task DatePickerShowMethodAndOnCloseFireOnce()
        {
            int closeCount = 0;
            var dp = Render<SfDatePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnClose, (PopupObjectArgs args) => closeCount++));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");

            await dp.InvokeAsync(() => dp.Instance.HidePopupAsync());
            Assert.Equal(1, closeCount);
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker - ShowPopupAsync opens the list without a user click")]
        public async Task TimePickerShowMethodOpensList()
        {
            var tp = Render<SfTimePicker<DateTime?>>();
            await tp.InvokeAsync(() => tp.Instance.ShowPopupAsync());
            tp.WaitForState(() => tp.Find("input").GetAttribute("aria-expanded") == "true");
            Assert.NotNull(tp.Find(".e-popup.e-timepicker"));

            JSRuntimeInvocation popupFocus = JSInterop.Invocations.First(i => i.Identifier == "focusInitial");
            Assert.False(Assert.IsType<bool>(popupFocus.Arguments[2]));
            Assert.False(Assert.IsType<bool>(popupFocus.Arguments[3]));
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker - Leaving the non-modal input still closes the open list")]
        public async Task TimePickerDesktopBlurClosesList()
        {
            var tp = Render<SfTimePicker<DateTime?>>();
            await tp.InvokeAsync(() => tp.Instance.ShowPopupAsync());
            tp.WaitForState(() => tp.FindAll(".e-popup.e-timepicker").Count == 1);

            tp.Find("input").Blur();

            Assert.Empty(tp.FindAll(".e-popup.e-timepicker"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Escape closes the open calendar")]
        public void DatePickerEscapeClosesCalendar()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");

            dp.Find("input").KeyDown(new KeyboardEventArgs { Key = "Escape" });
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "false");
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Disposing while open completes without error")]
        public void DatePickerDisposeWhileOpen()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");

            var exception = Record.Exception(() => dp.Dispose());
            Assert.Null(exception);
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker - Disposing while the list is open completes without error")]
        public void TimePickerDisposeWhileOpen()
        {
            var tp = Render<SfTimePicker<DateTime?>>();
            tp.Find(".e-clock").Click();
            tp.WaitForState(() => tp.Find("input").GetAttribute("aria-expanded") == "true");

            var exception = Record.Exception(() => tp.Dispose());
            Assert.Null(exception);
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Disposing while a surface is open completes without error")]
        public void DateTimePickerDisposeWhileOpen()
        {
            var dtp = Render<SfDateTimePicker<DateTime?>>();
            dtp.Find(".e-timeline-today").Click();
            dtp.WaitForState(() => dtp.Find("input").GetAttribute("aria-expanded") == "true");

            var exception = Record.Exception(() => dtp.Dispose());
            Assert.Null(exception);
        }

        [Fact(Timeout = 10000, DisplayName = "Appearance - Width, CssClass and HtmlAttributes reach the picker markup")]
        public void WidthCssClassAndHtmlAttributesApply()
        {
            var attributes = new Dictionary<string, object> { { "data-test", "picker-attr" } };
            var dp = Render<SfDatePicker<DateTime?>>(parameters => parameters
                .Add(p => p.Width, "320px")
                .Add(p => p.CssClass, "picker-css")
                .Add(p => p.HtmlAttributes, attributes));
            Assert.Contains("320px", dp.Markup, StringComparison.Ordinal);
            Assert.Contains("picker-css", dp.Markup, StringComparison.Ordinal);
            Assert.Contains("data-test=\"picker-attr\"", dp.Markup, StringComparison.Ordinal);
        }

        [Fact(Timeout = 10000, DisplayName = "Event arguments - public OnOpen argument exposes Cancel and no SfPopup close reason")]
        public void PublicEventArgumentsExposeNoCloseReason()
        {
            var publicNames = typeof(PopupObjectArgs).GetProperties().Select(p => p.Name)
                .Concat(typeof(PopupEventArgs).GetProperties().Select(p => p.Name)).ToList();
            Assert.Contains("Cancel", publicNames);
            Assert.DoesNotContain(publicNames, n => n.Contains("CloseReason", StringComparison.Ordinal));

            var internalNames = typeof(DatePickerPopupArgs).GetProperties().Select(p => p.Name).ToList();
            Assert.Contains("Event", internalNames);
            Assert.Contains("PreventDefault", internalNames);
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker - OnOpen cancellation keeps the time list closed")]
        public void TimePickerOpenCancellationKeepsStateClosed()
        {
            int openCount = 0;
            var tp = Render<SfTimePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnOpen, (PopupEventArgs args) => { openCount++; args.Cancel = true; }));
            tp.Find(".e-clock").Click();
            tp.WaitForState(() => openCount == 1);

            Assert.Equal("false", tp.Find("input").GetAttribute("aria-expanded"));
            Assert.Empty(tp.FindAll(".e-popup.e-timepicker"));
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker - Time list open state is reflected in aria-expanded")]
        public void TimePickerOpenUpdatesAriaExpanded()
        {
            var tp = Render<SfTimePicker<DateTime?>>();
            tp.Find(".e-clock").Click();
            tp.WaitForState(() => tp.Find("input").GetAttribute("aria-expanded") == "true");

            Assert.NotNull(tp.Find(".e-popup.e-timepicker"));
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Calendar and time list never show together")]
        public async Task DateTimePickerSingleActiveSurface()
        {
            SetupCalendarInterop();
            var dtp = Render<SfDateTimePicker<DateTime?>>();
            await dtp.Find(".e-timeline-today").ClickAsync(new MouseEventArgs());
            dtp.WaitForState(() => dtp.FindAll(".e-popup").Count == 1);
            dtp.WaitForState(() => PickerJsCalls().Contains("renderCalendar"));

            int callsBeforeTimeOpen = PickerJsCalls().Count;
            await dtp.Find(".e-clock").ClickAsync(new MouseEventArgs());
            dtp.WaitForState(() => PickerJsCalls().Skip(callsBeforeTimeOpen).Contains("renderTimeList"));
            Assert.Equal(new[] { "closePopup", "renderTimeList" }, PickerJsCalls().Skip(callsBeforeTimeOpen));

            await dtp.InvokeAsync(() => dtp.Instance.ClosePopupAsync());
            dtp.WaitForState(() =>
                dtp.FindAll(".e-popup").Count == 1 &&
                dtp.FindAll(".e-timepicker-sfpopup").Count == 1 &&
                dtp.FindAll(".e-datepicker-sfpopup").Count == 0);
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Each surface has its own root id and aria-owns follows the open surface")]
        public void DateTimePickerSurfaceIdsAndAriaOwns()
        {
            var dtp = Render<SfDateTimePicker<DateTime?>>();
            var id = dtp.Instance.ID;
            var input = dtp.Find("input");

            dtp.Find(".e-timeline-today").Click();
            dtp.WaitForState(() => dtp.FindAll("#" + id + "_popup").Count == 1);
            Assert.Equal(id + "_popup", input.GetAttribute("aria-owns"));

            dtp.Find(".e-clock").Click();
            dtp.WaitForState(() => dtp.FindAll("#" + id + "_timepopup").Count == 1);
            Assert.Equal(id + "_timepopup", input.GetAttribute("aria-owns"));

            dtp.WaitForState(() => PopupModule.Invocations["focusInitial"].Count >= 2);
            Assert.All(PopupModule.Invocations["focusInitial"], invocation =>
            {
                Assert.False(Assert.IsType<bool>(invocation.Arguments[2]));
                Assert.False(Assert.IsType<bool>(invocation.Arguments[3]));
            });
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Canceled time list open leaves the open calendar unchanged")]
        public void DateTimePickerCanceledTimeOpenKeepsCalendar()
        {
            bool cancelTime = false;
            var dtp = Render<SfDateTimePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnOpen, (PopupObjectArgs args) => { args.Cancel = cancelTime; }));
            dtp.Find(".e-timeline-today").Click();
            dtp.WaitForState(() => dtp.FindAll(".e-popup").Count == 1 && dtp.Find("input").GetAttribute("aria-expanded") == "true");

            cancelTime = true;
            dtp.Find(".e-clock").Click();

            Assert.Equal("true", dtp.Find("input").GetAttribute("aria-expanded"));
            Assert.Equal(0, dtp.FindAll(".e-popup.e-timepicker").Count);
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Time list open runs OnOpen before the calendar closes")]
        public async Task DateTimePickerTimeOpenRunsOnOpenBeforeCalendarClose()
        {
            SetupCalendarInterop();
            var events = new List<string>();
            int closeCallsAtOnOpen = -1;
            var dtp = Render<SfDateTimePicker<DateTime?>>(parameters => parameters
                .Add(p => p.OnOpen, (PopupObjectArgs args) =>
                {
                    events.Add("OnOpen");
                    closeCallsAtOnOpen = PickerJsCalls().Count(id => id == "closePopup");
                }));
            await dtp.Find(".e-timeline-today").ClickAsync(new MouseEventArgs());
            dtp.WaitForState(() => dtp.FindAll(".e-popup").Count == 1 && dtp.Find("input").GetAttribute("aria-expanded") == "true");
            dtp.WaitForState(() => PickerJsCalls().Contains("renderCalendar"));
            events.Clear();
            closeCallsAtOnOpen = -1;
            int closeCallsBeforeTimeOpen = PickerJsCalls().Count(id => id == "closePopup");
            int callsBeforeTimeOpen = PickerJsCalls().Count;

            await dtp.Find(".e-clock").ClickAsync(new MouseEventArgs());
            dtp.WaitForState(() => PickerJsCalls().Skip(callsBeforeTimeOpen).Contains("renderTimeList"));

            Assert.Equal(new[] { "OnOpen" }, events);
            Assert.Equal(closeCallsBeforeTimeOpen, closeCallsAtOnOpen);
            Assert.Equal(
                new[] { "closePopup", "renderTimeList" },
                PickerJsCalls().Skip(callsBeforeTimeOpen));
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Date activation closes the time list and opens the calendar")]
        public void DateTimePickerDateOpenReplacesTimeList()
        {
            var dtp = Render<SfDateTimePicker<DateTime?>>();
            dtp.Find(".e-clock").Click();
            dtp.WaitForState(() => dtp.FindAll(".e-popup.e-timepicker").Count == 1);

            dtp.Find(".e-timeline-today").Click();
            dtp.WaitForState(() => dtp.FindAll(".e-popup").Count == 1 && dtp.FindAll(".e-popup.e-timepicker").Count == 0);

            Assert.Equal("true", dtp.Find("input").GetAttribute("aria-expanded"));
            Assert.Equal(0, dtp.FindAll(".e-popup.e-timepicker").Count);
        }

        private List<string> PickerJsCalls()
        {
            return JSInterop.Invocations
                .Select(i => i.Identifier)
                .Where(id => id == "renderTimeList" || id == "renderCalendar" || id == "closePopup")
                .ToList();
        }

        private int TextboxModuleImportCount()
        {
            const string textBoxModule = "./_content/Syncfusion.Blazor.Toolkit/scripts/textbox.js";
            return JSInterop.Invocations.Count(i =>
                i.Identifier == "import" &&
                string.Equals(i.Arguments.FirstOrDefault() as string, textBoxModule, StringComparison.Ordinal));
        }

        private void SetupCalendarInterop()
        {
            var datePickerModule = JSInterop.SetupModule("./_content/Syncfusion.Blazor.Toolkit/scripts/datepicker.js");
            datePickerModule.Mode = JSRuntimeMode.Loose;
            datePickerModule.Setup<bool>("renderCalendar", _ => true).SetResult(true);
        }
    }
}
