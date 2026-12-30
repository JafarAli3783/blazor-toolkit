using System;
using System.Linq;
using Bunit;
using Microsoft.AspNetCore.Components;
using Syncfusion.Blazor.Toolkit;
using Syncfusion.Blazor.Toolkit.Tests.Popup;
using Xunit;

namespace Syncfusion.Blazor.Toolkit.Tests.Calendars.TimePicker
{
    /// <summary>
    /// Verifies that the TimePicker records the committed open state of its SfPopup-rendered time list,
    /// which the client script reads for keyboard and outside-click policy (no legacy popup instance is involved).
    /// </summary>
    public class TimePickerListStateTests : PopupJsMock
    {
        private IRenderedComponent<SfTimePicker<DateTime>> RenderPicker(EventCallback<PopupEventArgs>? onOpen = null)
        {
            return onOpen.HasValue
                ? Render<SfTimePicker<DateTime>>(p => p
                    .Add(x => x.Value, new DateTime(2020, 1, 1, 9, 0, 0))
                    .Add(x => x.Format, "h:mm tt")
                    .Add(x => x.OnOpen, onOpen.Value))
                : Render<SfTimePicker<DateTime>>(p => p
                    .Add(x => x.Value, new DateTime(2020, 1, 1, 9, 0, 0))
                    .Add(x => x.Format, "h:mm tt"));
        }

        private object?[] LastListStateArguments()
        {
            return JSInterop.Invocations
                .Where(i => i.Identifier == "setListOpen")
                .Select(i => i.Arguments.ToArray())
                .LastOrDefault() ?? Array.Empty<object?>();
        }

        [Fact(Timeout = 10000)]
        public async System.Threading.Tasks.Task ShowPopup_RecordsOpenState_ForTheTimeListPopup()
        {
            var cut = RenderPicker();

            await cut.Instance.ShowPopupAsync();

            var args = LastListStateArguments();
            Assert.Equal(true, args[1]);
            Assert.Equal(cut.Find("input").Id + "_popup", args[2]);
        }

        [Fact(Timeout = 10000)]
        public async System.Threading.Tasks.Task HidePopup_RecordsClosedState_AfterOpen()
        {
            var cut = RenderPicker();
            await cut.Instance.ShowPopupAsync();

            await cut.Instance.HidePopupAsync();

            var args = LastListStateArguments();
            Assert.Equal(false, args[1]);
            Assert.Equal(cut.Find("input").Id + "_popup", args[2]);
        }

        [Fact(Timeout = 10000)]
        public async System.Threading.Tasks.Task CanceledOpen_RecordsNoOpenState()
        {
            var cut = RenderPicker(EventCallback.Factory.Create<PopupEventArgs>(this, args => args.Cancel = true));
            var expandedBefore = cut.Find("input").GetAttribute("aria-expanded");

            await cut.Instance.ShowPopupAsync();

            Assert.DoesNotContain(JSInterop.Invocations, i => i.Identifier == "setListOpen");
            Assert.Equal(expandedBefore, cut.Find("input").GetAttribute("aria-expanded"));
        }
    }
}
