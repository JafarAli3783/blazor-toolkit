using System;
using System.Linq;
using System.Threading.Tasks;
using Bunit;
using Microsoft.AspNetCore.Components.Web;
using Syncfusion.Blazor.Toolkit.Tests.Base;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.PickerPopup
{
    /// <summary>
    /// Regression tests for the mobile (device-mode) close path. A selection closes the picker from
    /// JavaScript; the close must reach the rendered DOM, not only the component state, or the popup
    /// stays on screen after selection. A canceled close must leave the popup open.
    /// </summary>
    public class DeviceCloseRenderTests : BunitTestContext
    {
        private void SetupDeviceMode()
        {
            var popupModule = JSInterop.SetupModule("./_content/Syncfusion.Blazor.Toolkit/scripts/popup.js");
            popupModule.Mode = JSRuntimeMode.Loose;
            popupModule.Setup<string>("position", _ => true).SetResult(Tests.Popup.PopupJsMock.PositionOk("Center"));
            JSInterop.Setup<bool>("isDevice").SetResult(true);
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker device - Accepted JavaScript close removes the popup from the DOM")]
        public async Task DatePickerDeviceAcceptedCloseRemovesPopup()
        {
            SetupDeviceMode();
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5)));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll("[aria-modal='true']").Count == 1);

            JSRuntimeInvocation focus = JSInterop.Invocations.First(i => i.Identifier == "focusInitial");
            Assert.False(Assert.IsType<bool>(focus.Arguments[2]));
            Assert.True(Assert.IsType<bool>(focus.Arguments[3]));

            await dp.InvokeAsync(() => dp.Instance.ClosePopupAsync());

            dp.WaitForState(() => dp.FindAll(".e-datepicker-sfpopup").Count == 0);
            Assert.Equal("false", dp.Find("input").GetAttribute("aria-expanded"));
        }

        [Fact(Timeout = 10000, DisplayName = "DateTimePicker device - Accepted JavaScript close of the time list removes its popup from the DOM")]
        public async Task DateTimePickerDeviceAcceptedTimeListCloseRemovesPopup()
        {
            SetupDeviceMode();
            var dtp = Render<SfDateTimePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5, 10, 0, 0)));
            await dtp.Find(".e-clock").ClickAsync(new MouseEventArgs());
            dtp.WaitForState(() => dtp.FindAll(".e-timepicker-sfpopup").Count == 1);

            JSRuntimeInvocation focus = JSInterop.Invocations.First(i => i.Identifier == "focusInitial");
            Assert.False(Assert.IsType<bool>(focus.Arguments[2]));
            Assert.True(Assert.IsType<bool>(focus.Arguments[3]));

            await dtp.InvokeAsync(() => dtp.Instance.ClosePopupAsync());

            dtp.WaitForState(() => dtp.FindAll(".e-timepicker-sfpopup").Count == 0);
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker device - Blur into the modal list does not close it")]
        public async Task TimePickerDeviceFocusWithinListDoesNotClosePopup()
        {
            SetupDeviceMode();
            var tp = Render<SfTimePicker<DateTime?>>();
            await tp.InvokeAsync(() => tp.Instance.ShowPopupAsync());
            tp.WaitForState(() => tp.FindAll("[aria-modal='true']").Count == 1);

            JSRuntimeInvocation focus = JSInterop.Invocations.First(i => i.Identifier == "focusInitial");
            Assert.False(Assert.IsType<bool>(focus.Arguments[2]));
            Assert.True(Assert.IsType<bool>(focus.Arguments[3]));

            tp.Find("input").Blur();

            Assert.Single(tp.FindAll("[aria-modal='true']"));
            Assert.Single(tp.FindAll(".e-popup.e-timepicker"));
        }

        [Fact(Timeout = 10000, DisplayName = "TimePicker device - Icon toggle closes the open modal list")]
        public void TimePickerDeviceIconToggleClosesPopup()
        {
            SetupDeviceMode();
            var tp = Render<SfTimePicker<DateTime?>>();
            tp.Find(".e-clock").Click();
            tp.WaitForState(() => tp.FindAll(".e-popup.e-timepicker").Count == 1);

            tp.Find(".e-clock").Click();

            tp.WaitForState(() => tp.FindAll(".e-popup.e-timepicker").Count == 0);
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker device - Canceled close keeps the popup open")]
        public async Task DatePickerDeviceCanceledCloseKeepsPopupOpen()
        {
            SetupDeviceMode();
            var dp = Render<SfDatePicker<DateTime?>>(param => param.Add(p => p.Value, new DateTime(2021, 3, 5))
                .Add(p => p.OnClose, (PopupObjectArgs args) => args.Cancel = true));
            await dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            dp.WaitForState(() => dp.FindAll("[aria-modal='true']").Count == 1);

            await dp.InvokeAsync(() => dp.Instance.HidePopupAsync());

            Assert.Single(dp.FindAll(".e-datepicker-sfpopup"));
            Assert.Equal("true", dp.Find("input").GetAttribute("aria-expanded"));
        }
    }
}
