using Bunit;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit.Tests.Base;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.PickerPopup
{
    /// <summary>
    /// Deterministic regression tests for the device-mode race: an open request made before the
    /// <c>isDevice</c> JavaScript call completes must wait for it and then use the device surface.
    /// The <c>isDevice</c> result is held by a bUnit invocation handler, so no timers are used.
    /// Before the result is released the picker must still be closed; without the readiness wait
    /// it opens on the desktop surface at once.
    /// </summary>
    public class DeviceModeReadinessTests : BunitTestContext
    {
        [Fact(Timeout = 10000, DisplayName = "DatePicker - Open waits for device-mode detection and then uses the device surface")]
        public async Task DatePickerOpenWaitsForDeviceMode()
        {
            var popupModule = JSInterop.SetupModule("./_content/Syncfusion.Blazor.Toolkit/scripts/popup.js");
            popupModule.Mode = JSRuntimeMode.Loose;
            popupModule.Setup<string>("position", _ => true).SetResult(Tests.Popup.PopupJsMock.PositionOk("Center"));
            var isDevice = JSInterop.Setup<bool>("isDevice");
            var dp = Render<SfDatePicker<DateTime?>>();

            var open = dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            Assert.NotEqual("true", dp.Find("input").GetAttribute("aria-expanded"));
            Assert.Empty(dp.FindAll(".e-popup"));

            isDevice.SetResult(true);
            await open;

            Assert.NotEmpty(dp.FindAll("[aria-modal='true']"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Failed device-mode detection faults the open request instead of falling back")]
        public async Task DatePickerOpenFaultsWhenDeviceModeFails()
        {
            var isDevice = JSInterop.Setup<bool>("isDevice");
            var dp = Render<SfDatePicker<DateTime?>>();

            var open = dp.InvokeAsync(() => dp.Instance.ShowPopupAsync());
            Assert.Empty(dp.FindAll(".e-popup"));

            isDevice.SetException(new InvalidOperationException("isDevice failed"));
            var exception = await Assert.ThrowsAnyAsync<Exception>(() => open);
            Assert.Contains("isDevice failed", exception.ToString(), StringComparison.Ordinal);
            Assert.Empty(dp.FindAll(".e-popup"));
        }
    }
}
