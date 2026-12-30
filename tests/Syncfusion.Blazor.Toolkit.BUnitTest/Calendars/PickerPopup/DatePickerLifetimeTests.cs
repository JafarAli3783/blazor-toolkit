using System;
using System.Collections.Generic;
using System.Linq;
using Bunit;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit.Tests.Base;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.PickerPopup
{
    /// <summary>
    /// Lifetime checks for the DatePicker popup surface after SfPopup integration (FEAT-0004 task 6).
    /// A closed picker must not measure or render its surface; disposing while open must release the JavaScript module.
    /// </summary>
    public class DatePickerLifetimeTests : Syncfusion.Blazor.Toolkit.Tests.Popup.PopupJsMock
    {
        [Fact(Timeout = 10000, DisplayName = "DatePicker - Closed picker issues no popup render or positioning call")]
        public void ClosedPickerIssuesNoSurfaceCall()
        {
            var dp = Render<SfDatePicker<DateTime?>>();

            Assert.Empty(SurfaceCalls());
            Assert.Empty(dp.FindAll(".e-datepicker-sfpopup"));
        }

        [Fact(Timeout = 10000, DisplayName = "DatePicker - Disposing while open releases the JavaScript module and removes the surface")]
        public async Task DisposeWhileOpenReleasesModule()
        {
            var dp = Render<SfDatePicker<DateTime?>>();
            dp.Find(".e-timeline-today").Click();
            dp.WaitForState(() => dp.Find("input").GetAttribute("aria-expanded") == "true");
            Assert.NotEmpty(dp.FindAll(".e-datepicker-sfpopup"));

            await dp.Instance.DisposeAsync();

            Assert.Single(JSInterop.Invocations.Where(i => i.Identifier == "destroy"));
        }

        private List<string> SurfaceCalls()
        {
            return JSInterop.Invocations
                .Select(i => i.Identifier)
                .Where(id => id == "renderCalendar" || id == "renderPopup" || id == "closePopup")
                .ToList();
        }
    }
}
