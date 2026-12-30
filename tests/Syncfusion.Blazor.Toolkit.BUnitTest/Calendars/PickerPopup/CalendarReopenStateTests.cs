using System;
using System.Linq;
using System.Threading.Tasks;
using Bunit;
using Microsoft.AspNetCore.Components.Web;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit.Tests.Base;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.PickerPopup
{
    /// <summary>
    /// Reopen behaviour of the calendar popup. A reopened calendar must show the configured Start view
    /// around the selected value (or today when none is set), limited by Depth, and a Today selection
    /// must not leave the calendar on the view navigated away from before it.
    /// </summary>
    /// <remarks>
    /// Close steps call <c>ClosePopupAsync</c>, the state transition that the JavaScript close callback performs.
    /// <c>HidePopupAsync</c> only requests the JavaScript close, which the BUnit mock does not complete.
    /// </remarks>
    public class CalendarReopenStateTests : Syncfusion.Blazor.Toolkit.Tests.Popup.PopupJsMock
    {
        [Fact(Timeout = 10000, DisplayName = "DatePicker - Reopen after switching to Year returns to the default Month Start view")]
        public async Task DatePickerReopenReturnsToStartView()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5)));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
            await dp.InvokeAsync(() => dp.Instance.NavigateAsync(CalendarView.Year, new DateTime(2021, 3, 5)));
            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");

            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());

            dp.WaitForState(() => dp.Instance.CurrentView() == "Month");
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Reopen honours a configured Start of Year")]
        public async Task DatePickerReopenHonoursStartYear()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5))
                .Add(p => p.Start, CalendarView.Year)
                .Add(p => p.Depth, CalendarView.Decade));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");
            dp.Find(".e-title").Click();
            dp.WaitForState(() => dp.Instance.CurrentView() == "Decade");

            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());

            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Reopen never exceeds a Start and Depth of Year after title navigation")]
        public async Task DatePickerReopenNeverExceedsDepth()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5))
                .Add(p => p.Start, CalendarView.Year)
                .Add(p => p.Depth, CalendarView.Year));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");
            dp.Find(".e-title").Click();
            dp.WaitForState(() => dp.Instance.CurrentView() == "Decade");

            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());

            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Today selection after navigating away reopens on today's month")]
        public async Task DatePickerTodayThenReopenShowsToday()
        {
            SetupCalendarInterop();
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2010, 3, 5)));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
            await dp.InvokeAsync(() => dp.Instance.NavigateAsync(CalendarView.Year, new DateTime(2010, 3, 5)));
            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");

            int closeCallsBeforeToday = JSInterop.Invocations.Count(invocation => invocation.Identifier == "closePopup");
            await dp.Find(".e-btn.e-today").ClickAsync(new MouseEventArgs());
            Assert.Equal(closeCallsBeforeToday + 1, JSInterop.Invocations.Count(invocation => invocation.Identifier == "closePopup"));
            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "false");
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());

            dp.WaitForState(() => dp.Instance.CurrentView() == "Month" && dp.Find(".e-title").TextContent.Contains(DateTime.Today.Year.ToString()));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Canceled close keeps the navigated view")]
        public async Task DatePickerCanceledCloseKeepsNavigatedView()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5))
                .Add(p => p.OnClose, (PopupObjectArgs args) => args.Cancel = true));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
            await dp.InvokeAsync(() => dp.Instance.NavigateAsync(CalendarView.Year, new DateTime(2021, 3, 5)));
            dp.WaitForState(() => dp.Instance.CurrentView() == "Year");

            await dp.InvokeAsync(() => dp.Instance.HidePopupAsync());

            Assert.Equal("Year", dp.Instance.CurrentView());
            Assert.Single(dp.FindAll(".e-datepicker-sfpopup"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Repeated month navigation and view switch with close and reopen stays on Start")]
        public async Task DatePickerRepeatedCyclesStayOnStart()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5)));

            for (int cycle = 0; cycle < 3; cycle++)
            {
                await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
                dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);
                dp.WaitForState(() => dp.Instance.CurrentView() == "Month");
                await dp.InvokeAsync(() => dp.Instance.NavigateAsync(CalendarView.Year, new DateTime(2021, 3, 5)));
                dp.WaitForState(() => dp.Instance.CurrentView() == "Year");
                await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
                dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            }

            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.Instance.CurrentView() == "Month");
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker - Reopen of the calendar after switching to Year returns to the Month Start view")]
        public async Task DateTimePickerReopenReturnsToStartView()
        {
            var dtp = Render<SfDateTimePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5, 10, 0, 0)));
            await dtp.InvokeAsync(() => dtp.Instance.ShowPopupAsync());
            dtp.WaitForState(() => dtp.FindAll(".e-datepicker-sfpopup").Count == 1);
            await dtp.InvokeAsync(() => dtp.Instance.NavigateAsync(CalendarView.Year, new DateTime(2021, 3, 5, 10, 0, 0)));
            dtp.WaitForState(() => dtp.Instance.CurrentView() == "Year");

            await dtp.InvokeAsync(() => dtp.Instance.ClosePopupAsync());
            dtp.WaitForState(() => dtp.FindAll(".e-datepicker-sfpopup").Count == 0);
            await dtp.InvokeAsync(() => dtp.Instance.ShowPopupAsync());

            dtp.WaitForState(() => dtp.Instance.CurrentView() == "Month");
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - NavigateToAsync after calendar disposal is a no-op without throwing")]
        public async Task DatePickerNavigateToAfterDisposeDoesNotThrow()
        {
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5)));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 1);

            var cal = dp.FindComponent<Syncfusion.Blazor.Toolkit.Calendars.Internal.CalendarBaseRender<DateTime?>>().Instance;
            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());
            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);

            await dp.InvokeAsync(() => cal.NavigateToAsync(CalendarView.Month, new DateTime(2021, 3, 5)));
            Assert.Equal(0, dp.FindAll(".e-datepicker-sfpopup").Count);
        }

        private void SetupCalendarInterop()
        {
            var datePickerModule = JSInterop.SetupModule("./_content/Syncfusion.Blazor.Toolkit/scripts/datepicker.js");
            datePickerModule.Mode = JSRuntimeMode.Loose;
            datePickerModule.Setup<bool>("renderCalendar", _ => true).SetResult(true);
        }
    }
}
