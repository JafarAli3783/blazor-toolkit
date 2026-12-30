using Syncfusion.Blazor.Toolkit.Internal;

namespace Syncfusion.Blazor.Toolkit
{
    /// <summary>
    /// The DateTimePicker is a graphical user interface component that allows users to select both date and time values through an interactive popup interface.
    /// </summary>
    public partial class SfDateTimePicker<TValue>
    {
        /// <summary>
        /// Returns the DOM element id that the input's <c>aria-owns</c> attribute should point to
        /// while a popup is open. The calendar popup uses <c>{ID}_popup</c>; the time-list popup uses
        /// its own stable <c>{ID}_timepopup</c> id, matching the <c>Id</c> of its <c>SfPopup</c> in
        /// <c>SfDateTimePicker.razor</c>.
        /// </summary>
        /// <returns>The element id that <c>aria-owns</c> should reference.</returns>
        /// <remarks>
        /// The two surfaces must not share a root id: the time list opens while the calendar root is
        /// still being torn down, and a shared id made the list open on the closing calendar's root
        /// (FEAT-0004 task 8, approved R15.8). A mismatched target would trigger axe-core's
        /// <c>aria-valid-attr-value</c> rule.
        /// </remarks>
        protected override string GetAriaOwnsTarget()
        {
            return IsDatePickerPopup ? base.GetAriaOwnsTarget() : ID + TIME_POPUPS;
        }
        /// <summary>
        /// Opens the date picker popup to show the calendar for date selection.
        /// </summary>
        /// <returns>A <see cref="Task"/> representing the asynchronous operation.</returns>
        /// <remarks>
        /// This method programmatically opens the calendar popup, allowing users to select a date.
        /// It's useful for implementing custom UI behaviors or keyboard shortcuts that should open the date picker.
        /// </remarks>
        /// <example>
        /// Opening the date popup programmatically:
        /// <code><![CDATA[
        /// @ref SfDateTimePicker<DateTime> dateTimePicker;
        /// 
        /// private async Task OpenCalendar()
        /// {
        ///     await dateTimePicker.ShowDatePopupAsync();
        /// }
        /// ]]></code>
        /// </example>
        public async Task ShowDatePopupAsync()
        {
            await OpenPopupAsync().ConfigureAwait(false);
        }

        /// <summary>
        /// Opens the time picker popup to show the time selection list.
        /// </summary>
        /// <returns>A <see cref="Task"/> representing the asynchronous operation.</returns>
        /// <remarks>
        /// This method programmatically opens the time selection popup, displaying a list of available time options
        /// based on the configured step interval. The time icon is also activated to reflect the popup state.
        /// It's useful for implementing custom behaviors that need to show the time picker.
        /// </remarks>
        /// <example>
        /// Opening the time popup programmatically:
        /// <code><![CDATA[
        /// @ref SfDateTimePicker<DateTime> dateTimePicker;
        /// 
        /// private async Task OpenTimeList()
        /// {
        ///     await dateTimePicker.ShowTimePopupAsync();
        /// }
        /// ]]></code>
        /// </example>
        public async Task ShowTimePopupAsync()
        {
            IsDatePickerPopup = false;
            if (TimeIcon is not null)
            {
                TimeIcon = SfBaseUtils.AddClass(TimeIcon, ACTIVE);
            }
            await OpenPopupAsync(null).ConfigureAwait(false);
        }
    }
}
