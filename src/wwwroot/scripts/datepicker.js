const DatePickerInternal = (function () {
    'use strict';

    var ROOT = 'e-datepicker';
    var POPUPDIMENSION = '240px';
    var HALFPOSITION = 2;
    var POPUP_CONTAINER = 'e-popup-wrapper';
    var POPUP = 'e-popup';
    var CONENT = 'e-content';
    var CONTENT = CONENT;
    var FOOTER_CONTAINER = 'e-footer-container';
    var TBODY = 'tbody';
    var TABLE = 'table';
    var HIDE_POPUP = 'HidePopupElementAsync';
    var CLOSE_POPUP = 'ClosePopupAsync';
    var MOUSE_TOUCH_EVENT = 'mousedown touchstart';
    var MOUSEOVER = 'mouseover';
    var SELECTED = 'e-selected';
    var DAY = 'e-day';
    var TODAY = 'e-today';
    var BTN = 'e-btn';
    var INPUTCONTAINER = 'e-input-group';
    var ARIA_ACTIVE_DESCENDANT = 'aria-activedescendant';
    var LISTCLASS = 'e-list-item';
    var HOVER = 'e-hover';
    var DATE = new Date().getDate();
    var MONTH = new Date().getMonth();
    var YEAR = new Date().getFullYear();
    var CSS_CLASSES = {
        POPUP_EXPAND: 'e-popup-expand',
        NAVIGATION: 'e-navigation',
        ACTIVE: 'e-active',
        CLEAR_ICON: 'e-clear-icon',
        DATETIMEPICKER: 'e-datetimepicker'
    };
    var SfDatePicker = /** @class */ (function () {
        function SfDatePicker(dataId, containerElement, element, dotnetRef, options) {
            window.sfBlazorToolkit.base = window.sfBlazorToolkit.base;
            this.componentName = 'DatePicker';
            this.dataId = dataId;
            this.containerElement = containerElement;
            this.element = element;
            this.options = options;
            window.sfBlazorToolkit.base.setCompInstance(this);
            this.dotNetRef = dotnetRef;
            this.enableMask = this.options.enableMask;
            if (this.enableMask) {
                this.maskObj = new sfBlazorToolkit.MaskedDateTime();
                this.maskObj.element = this.element;
                this.maskObj.dateformat = this.options.format;
                this.maskObj.isRendered = this.options.isRendered;
                this.maskObj.componentName = this.componentName;
                this.maskObj.offset = this.options.offset;
                this.maskObj.floatLabelType = this.options.floatLabelType;
                this.maskObj.maskPlaceholderDictionary = this.options.maskPlaceholderDictionary;
                this.maskObj.dayAbbreviatedName = this.options.dayAbbreviatedName;
                this.maskObj.dayName = this.options.dayName;
                this.maskObj.dayPeriod = this.options.dayPeriod;
                this.maskObj.monthAbbreviatedName = this.options.monthAbbreviatedName;
                this.maskObj.monthName = this.options.monthName;
                this.maskObj.maskDateValue = !sfBlazorToolkit.base.isNullOrUndefined(this.options.value) ? new Date(this.options.value.toString()) : new Date();
                this.maskObj.maskDateValue.setMonth(0);
                this.maskObj.maskDateValue.setHours(0);
                this.maskObj.maskDateValue.setMinutes(0);
                this.maskObj.maskDateValue.setSeconds(0);
                this.maskObj.previousDate = new Date(this.maskObj.maskDateValue.getFullYear(), this.maskObj.maskDateValue.getMonth(), this.maskObj.maskDateValue.getDate(), this.maskObj.maskDateValue.getHours(), this.maskObj.maskDateValue.getMinutes(), this.maskObj.maskDateValue.getSeconds());
                this.removeEventListener();
                this.addEventListener();
            }
        }
        SfDatePicker.prototype.initialize = function () {
            var _this = this;
            this.index = this.options.showClearButton ? 2 : 1;
            sfBlazorToolkit.base.EventHandler.add(this.element, 'blur', this.inputBlurHandler, this);
            sfBlazorToolkit.base.EventHandler.add(window, 'resize', this.updateFloatLabelSize, this);
            setTimeout(function () {
                _this.updateFloatLabelSize();
            });
        };
        SfDatePicker.prototype.bindInputEvent = function () {
            if (this.enableMask) {
                sfBlazorToolkit.base.EventHandler.add(this.element, 'input', this.inputHandler, this);
            }
            else {
                sfBlazorToolkit.base.EventHandler.remove(this.element, 'input', this.inputHandler);
            }
        };
        SfDatePicker.prototype.addEventListener = function () {
            sfBlazorToolkit.base.EventHandler.add(this.element, 'mouseup', this.mouseUpHandler, this);
            sfBlazorToolkit.base.EventHandler.add(this.element, 'keydown', this.keydownHandler, this);
            sfBlazorToolkit.base.EventHandler.add(this.element, 'focus', this.focusHandler, this);
            this.bindInputEvent();
        };
        SfDatePicker.prototype.removeEventListener = function () {
            sfBlazorToolkit.base.EventHandler.remove(this.element, 'mouseup', this.mouseUpHandler);
            sfBlazorToolkit.base.EventHandler.remove(this.element, 'keydown', this.keydownHandler);
            sfBlazorToolkit.base.EventHandler.remove(this.element, 'focus', this.focusHandler);
        };
        SfDatePicker.prototype.mouseUpHandler = function (e) {
            if (this.enableMask) {
                var isbackward = this.maskObj.isNavigate ? false : true;
                this.maskObj.navigateSelection(isbackward);
                this.maskObj.element = this.element;
                e.preventDefault();
                this.maskObj.validCharacterCheck();
            }
        };
        SfDatePicker.prototype.focusHandler = function () {
            if (this.enableMask) {
                var inputElement = this.element;
                if (!this.options.value && this.options.placeholder && (this.maskObj.mask === inputElement.value || inputElement.value === '')) {
                    if (this.options.floatLabelType === 'Auto' || this.options.floatLabelType === 'Never' || this.options.placeholder) {
                        this.maskObj.updateCurrentValue(this.maskObj.mask);
                        inputElement.selectionStart = 0;
                        inputElement.selectionEnd = inputElement.value.length;
                    }
                }
            }
        };
        SfDatePicker.prototype.inputHandler = function (e) {
            if (this.enableMask) {
                this.maskObj.element = this.element;
                if (!sfBlazorToolkit.base.isNullOrUndefined(e) && !sfBlazorToolkit.base.isNullOrUndefined(e.inputType) && e.inputType === 'insertFromPaste') {
                    this.maskObj.maskPasteInputHandler();
                }
                else {
                    this.maskObj.maskInputHandler();
                }
            }
        };
        SfDatePicker.prototype.keydownHandler = function (e) {
            if (this.enableMask) {
                this.maskObj.element = this.element;
                this.maskObj.keydownHandler(e);
            }
        };
        SfDatePicker.prototype.inputBlurHandler = function (e) {
            if (this.isCalendar() && document.activeElement === this.element) {
                this.dotNetRef.invokeMethodAsync(HIDE_POPUP, e);
            }
        };
        SfDatePicker.prototype.mouseOverHandler = function (e) {
            if (this.popupContainer) {
                var popupListItem = this.popupContainer.querySelectorAll('.e-list-item.e-hover');
                if (popupListItem && popupListItem.length > 0) {
                    for (var i = 0; i < popupListItem.length; i++) {
                        if (popupListItem[i].classList.contains(HOVER)) {
                            popupListItem[i].classList.remove(HOVER);
                        }
                    }
                }
            }
            if (e.target) {
                e.target.classList.add(HOVER);
            }
        };
        // tslint:disable
        // Desktop calendar setup. SfPopup owns mounting, positioning, visibility and animation; this binds the calendar
        // inside the SfPopup root found by id. No Popup object is created and no node is moved.
        SfDatePicker.prototype.lockBodyScroll = function () {
            if (sfBlazorToolkit.base.isNullOrUndefined(this.savedBodyOverflow)) {
                this.savedBodyOverflow = document.body.style.overflow;
            }
            document.body.style.overflow = 'hidden';
        };

        SfDatePicker.prototype.unlockBodyScroll = function () {
            if (!sfBlazorToolkit.base.isNullOrUndefined(this.savedBodyOverflow)) {
                document.body.style.overflow = this.savedBodyOverflow;
                this.savedBodyOverflow = null;
            }
        };

        SfDatePicker.prototype.renderCalendar = function (popupRootId, options) {
            var popupContainer = document.getElementById(popupRootId);
            if (!popupContainer) {
                return false;
            }
            var calendarElement = popupContainer.querySelector(':scope > .e-popup-content > *');
            if (!calendarElement) {
                return false;
            }
            var tableBodyElement = calendarElement.querySelector(TBODY);
            var calendarTableBody = calendarElement.querySelector(TABLE + ' ' + TBODY);
            if (!tableBodyElement || !calendarTableBody) {
                return false;
            }

            this.options = options;
            if (this.options.enableMask) this.maskObj.isPopupOpen = true;
            this.isSfPopupSurface = true;
            this.popupContainer = popupContainer;
            this.calendarElement = calendarElement;
            this.tableBodyElement = tableBodyElement;
            calendarTableBody.className = '';
            if (sfBlazorToolkit.base.Browser.isDevice) {
                this.lockBodyScroll();
                this.iconRight = parseInt(window.getComputedStyle(this.calendarElement.querySelector('.e-header .e-prev')).marginRight, 10) > 16 ? true : false;
                this.touchModule = new sfBlazorToolkit.Touch(this.calendarElement.children[1], {
                    swipe: this.calendarScrollHandler.bind(this)
                });
                sfBlazorToolkit.base.EventHandler.add(this.calendarElement.children[1], 'touchstart', this.touchStartHandler, this);
            }
            if (document.activeElement === this.element) {
                this.bindFocusedCellHighlight();
            }
            sfBlazorToolkit.base.EventHandler.add(document, MOUSE_TOUCH_EVENT, this.documentHandler, this);
            this.bindPopupTabHandler();
            return true;
        };
        SfDatePicker.prototype.bindFocusedCellHighlight = function () {
            this.calendarElement.querySelector('.e-calendar-content-table').addEventListener('focus', function (e) {
                var focusedDate = e.target.querySelector('tr td.e-focused-date');
                var selectedDate = e.target.querySelector('tr td.e-selected');
                if (focusedDate && !focusedDate.classList.contains('e-focused-cell')) {
                    focusedDate.classList.add('e-focused-cell');
                }
                else if (selectedDate && !selectedDate.classList.contains('e-focused-cell')) {
                    selectedDate.classList.add('e-focused-cell');
                }
            });
            this.calendarElement.querySelector('.e-calendar-content-table').addEventListener('blur', function (e) {
                var focusedDate = e.target.querySelector('tr td.e-focused-date');
                var selectedDate = e.target.querySelector('tr td.e-selected');
                if (focusedDate && focusedDate.classList.contains('e-focused-cell')) {
                    focusedDate.classList.remove('e-focused-cell');
                }
                else if (selectedDate && selectedDate.classList.contains('e-focused-cell')) {
                    selectedDate.classList.remove('e-focused-cell');
                }
            });
        };
        SfDatePicker.prototype.renderTimeList = function (listElement, options, step, scrollTo) {
            this.options = options;
            this.isSfPopupSurface = true;
            // The SfPopup content wrapper is the scroll container for the time list.
            this.popupContainer = listElement.querySelector(':scope > .e-popup-content');
            if (sfBlazorToolkit.base.Browser.isDevice) {
                this.lockBodyScroll();
            }
            var popupListItem = this.popupContainer.querySelectorAll('.e-list-item');
            for (var i = 0; i < popupListItem.length; i++) {
                sfBlazorToolkit.base.EventHandler.add(popupListItem[i], MOUSEOVER, this.mouseOverHandler, this);
            }
            this.setScrollPosition();
            if (!sfBlazorToolkit.base.isNullOrUndefined(scrollTo) && this.checkDateValue(new Date(scrollTo)) && !(this.popupContainer.querySelector('.e-navigation') || this.popupContainer.querySelector('.e-active'))) {
                this.setScrollTo(step, scrollTo);
            }
            sfBlazorToolkit.base.EventHandler.add(document, MOUSE_TOUCH_EVENT, this.documentHandler, this);
            this.bindPopupTabHandler();
        };
        SfDatePicker.prototype.closePopup = function (closeEventArgs, options) {
            this.options = options;
            if (this.options.enableMask) this.maskObj.isPopupOpen = false;
            this.closeEventCallback(closeEventArgs);
        };
        SfDatePicker.prototype.calendarScrollHandler = function (e) {
            var direction = 0;
            if (this.iconRight) {
                switch (e.swipeDirection) {
                    case 'Left':
                        direction = 1;
                        break;
                    case 'Right':
                        direction = -1;
                        break;
                }
            }
            else {
                switch (e.swipeDirection) {
                    case 'Up':
                        direction = 1;
                        break;
                    case 'Down':
                        direction = -1;
                        break;
                }
            }
            if (this.isTouchstart && direction !== 0) {
                this.dotNetRef.invokeMethodAsync('ScrollToNextSection', direction === 1);
                this.isTouchstart = false;
            }
        };
        SfDatePicker.prototype.touchStartHandler = function (e) {
            this.isTouchstart = true;
        };
        SfDatePicker.prototype.getPopupHeight = function () {
            const height = parseInt(POPUPDIMENSION, 10);
            const popupHeight = this.popupContainer.getBoundingClientRect().height;
            return popupHeight > height ? height : popupHeight;
        };
        SfDatePicker.prototype.setScrollPosition = function () {
                if ((this.popupContainer && this.popupContainer.querySelector('.' + CSS_CLASSES.NAVIGATION) || this.popupContainer.querySelector('.' + CSS_CLASSES.ACTIVE))
                && !this.options.isDatePopup) {
                var selectElement = this.popupContainer.querySelector('.' + CSS_CLASSES.NAVIGATION) || this.popupContainer.querySelector('.' + CSS_CLASSES.ACTIVE);
                this.findScrollTop(selectElement);
            }
        };
        SfDatePicker.prototype.setScrollTo = function (step, scrollTo) {
            let element;
            if (!sfBlazorToolkit.base.isNullOrUndefined(this.popupContainer)) {
                const items = this.popupContainer.querySelectorAll('.' + LISTCLASS);
                if (items && items.length) {
                    var timeCollections = [];
                    for (let index = 0; index < items.length; index++) {
                        timeCollections.push(items[index].getAttribute('data-value'));
                    }
                    var initialTime = !sfBlazorToolkit.base.isNullOrUndefined(this.options.value) && typeof (this.options.value) === 'string' ? this.getDateObject(new Date(new Date().toDateString() + ' ' + timeCollections[0])).setMilliseconds(0) : new Date(new Date().toDateString() + ' ' + timeCollections[0]).setMilliseconds(0);
                    var scrollTime = this.getDateObject(new Date(scrollTo)).getTime();
                    element = items[Math.round((scrollTime - initialTime) / (step * 60000))];
                }
            }
            else {
                this.popupContainer.scrollTop = 0;
            }
            if (!sfBlazorToolkit.base.isNullOrUndefined(element)) {
                this.findScrollTop(element);
            }
            else {
                this.popupContainer.scrollTop = 0;
            }
        };
        SfDatePicker.prototype.getDateObject = function (text) {
            if (!sfBlazorToolkit.base.isNullOrUndefined(text)) {
                var dateValue = text;
                var isValue = !sfBlazorToolkit.base.isNullOrUndefined(this.options.value);
                var value = isValue ? typeof (this.options.value) === 'string' ? this.options.value : this.options.value.toString() : null;
                if (this.checkDateValue(dateValue)) {
                    var date = isValue ? new Date(value).getDate() : DATE;
                    var month = isValue ? new Date(value).getMonth() : MONTH;
                    var year = isValue ? new Date(value).getFullYear() : YEAR;
                    return new Date(year, month, date, dateValue.getHours(), dateValue.getMinutes(), dateValue.getSeconds());
                }
            }
            return null;
        };
        SfDatePicker.prototype.checkDateValue = function (value) {
            return (!sfBlazorToolkit.base.isNullOrUndefined(value) && value instanceof Date && !isNaN(+value)) ? value : null;
        };
        SfDatePicker.prototype.findScrollTop = function (element) {
            var listHeight = this.getPopupHeight();
            var nextEle = element.nextElementSibling;
            var height = nextEle ? nextEle.offsetTop : element.offsetTop;
            var liHeight = element.getBoundingClientRect().height;
            if ((height + element.offsetTop) > listHeight) {
                this.popupContainer.scrollTop = nextEle ? (height - (listHeight / HALFPOSITION + liHeight / HALFPOSITION)) : height;
            }
            else {
                this.popupContainer.scrollTop = 0;
            }
        };
        SfDatePicker.prototype.closeEventCallback = function (eventArgs) {
            var preventArgs = eventArgs;
            this.unbindPopupTabHandler();
            if (this.isSfPopupSurface && !this.isCalendar() && !preventArgs.cancel && this.popupContainer) {
                var listItems = this.popupContainer.querySelectorAll('.e-list-item');
                for (var j = 0; j < listItems.length; j++) {
                    sfBlazorToolkit.base.EventHandler.remove(listItems[j], MOUSEOVER, this.mouseOverHandler);
                }
            }
            if (this.isSfPopupSurface && !preventArgs.cancel && !this.isDisposed) {
                // Desktop: SfPopup owns visibility. Report the close so C# sets Visible to false.
                this.dotNetRef.invokeMethodAsync(CLOSE_POPUP).catch(function () { });
            }
            if (sfBlazorToolkit.base.Browser.isDevice) {
                // Device: SfPopup owns the backdrop and the dialog wrapper. The picker releases its body scroll lock.
                this.unlockBodyScroll();
            }
            sfBlazorToolkit.base.EventHandler.remove(document, MOUSE_TOUCH_EVENT, this.documentHandler);
            if (sfBlazorToolkit.base.Browser.isDevice && this.options.allowEdit && !this.options.readonly) {
                this.element.removeAttribute('readonly');
            }
        };
        SfDatePicker.prototype.documentHandler = function (e) {
            const target = e.target;
            const popupRoot = this.popupContainer;
            const popupObjExists = !sfBlazorToolkit.base.isNullOrUndefined(popupRoot);
            if (popupObjExists && (this.containerElement.contains(target) || popupRoot.contains(target)) && e.type !== 'touchstart') {
                e.preventDefault();
            }
            const clearElement = this.containerElement ? this.containerElement.querySelector('.' + CSS_CLASSES.CLEAR_ICON) : null;
            const selectedElement = this.tableBodyElement ? this.tableBodyElement.querySelector('.e-selected') : null;
            const dateValue = this.options.value ? this.options.value.toString() : null;
            if (target === clearElement && selectedElement) {
                sfBlazorToolkit.base.removeClass(this.tableBodyElement.querySelector('.e-selected'), SELECTED);
            }
            if (this.isDisposed) {
                return;
            }
            const pointerAction = this.getPopupPointerAction(target, dateValue);
            if (pointerAction === 'outside') {
                this.dotNetRef.invokeMethodAsync(HIDE_POPUP, e);
                this.element.focus();
            }
            else if (pointerAction === 'selectedDay' || pointerAction === 'today') {
                this.dotNetRef.invokeMethodAsync(HIDE_POPUP, e);
            }
        };
        // Picker-owned policy for a document pointer event while the calendar is open. Returns 'outside' for a pointer
        // outside the popup and the input container, 'selectedDay' or 'today' for a choice that closes the popup, or null.
        // Only the document handler registered by the SfPopup render paths calls it; it does not register or move any handler.
        SfDatePicker.prototype.getPopupPointerAction = function (target, dateValue) {
            const isInsideDatePopup = sfBlazorToolkit.base.closest(target, '.' + ROOT + '.' + POPUP_CONTAINER);
            const isInsideDateTimePopup = sfBlazorToolkit.base.closest(target, '.' + CSS_CLASSES.DATETIMEPICKER + '.' + POPUP_CONTAINER);
            const isInsideInputContainer = sfBlazorToolkit.base.closest(target, '.' + INPUTCONTAINER) === this.containerElement;
            if (!isInsideDatePopup && !isInsideDateTimePopup && !isInsideInputContainer && !target.classList.contains(DAY)) {
                return 'outside';
            }
            if (isInsideDatePopup) {
                if (target.classList.contains(DAY)
                    && !sfBlazorToolkit.base.isNullOrUndefined(target.parentElement)
                    && target.parentElement.classList.contains(SELECTED)
                    && sfBlazorToolkit.base.closest(target, '.' + CONENT)
                    && sfBlazorToolkit.base.closest(target, '.' + CONENT).classList.contains('e-' + this.options.depth.toLowerCase())) {
                    return 'selectedDay';
                }
                if (sfBlazorToolkit.base.closest(target, '.' + FOOTER_CONTAINER)
                    && target.classList.contains(TODAY)
                    && target.classList.contains(BTN)
                    && (+new Date(dateValue) === +this.generateTodayVal(new Date(dateValue)))) {
                    return 'today';
                }
            }
            return null;
        };
        SfDatePicker.prototype.generateTodayVal = function (value) {
            var tempValue = new Date();
            if (value) {
                tempValue.setHours(value.getHours());
                tempValue.setMinutes(value.getMinutes());
                tempValue.setSeconds(value.getSeconds());
                tempValue.setMilliseconds(value.getMilliseconds());
            }
            else {
                tempValue = new Date(tempValue.getFullYear(), tempValue.getMonth(), tempValue.getDate(), 0, 0, 0, 0);
            }
            return tempValue;
        };
        SfDatePicker.prototype.isCalendar = function () {
            return this.popupContainer && this.popupContainer.classList.contains('' + POPUP_CONTAINER);
        };
        SfDatePicker.prototype.setWidth = function (width) {
            if (typeof width === 'number' || typeof width === 'string') {
                width = width;
            }
            else {
                width = '100%';
            }
            return width;
        };
        SfDatePicker.prototype.setPopupWidth = function (width) {
            width = this.setWidth(width);
            if (width.indexOf('%') > -1) {
                var containerStyle = this.containerElement.getBoundingClientRect();
                var inputWidth = containerStyle.width * parseFloat(width) / 100;
                width = inputWidth.toString() + 'px';
            }
            return width;
        };
        SfDatePicker.prototype.updateAriaActiveDescendant = function (cellId) {
            this.element.setAttribute(ARIA_ACTIVE_DESCENDANT, cellId);
        };
        SfDatePicker.prototype.getTextWidth = function (text) {
            var tempSpan = sfBlazorToolkit.base.createElement('span', { styles: {
                'visibility': 'hidden', 'whiteSpace': 'nowrap'
            } });
            tempSpan.textContent = text;
            document.body.appendChild(tempSpan);
            var textWidth = tempSpan.offsetWidth;
            document.body.removeChild(tempSpan);
            return textWidth;
        };
        SfDatePicker.prototype.updateFloatLabelSize = function () {
            if (this.containerElement) {
                var floatLabel = this.containerElement.querySelector('.e-float-text');
                if (!sfBlazorToolkit.base.isNullOrUndefined(floatLabel) && !sfBlazorToolkit.base.isNullOrUndefined(this.element) && this.element.clientWidth > 0) {
                    if (this.element.clientWidth < this.getTextWidth(floatLabel.textContent)) {
                        floatLabel.style.width = this.element.clientWidth + 'px';
                    }
                    else {
                        floatLabel.style.width = '';
                    }
                }
            }
        };
        SfDatePicker.prototype.bindPopupTabHandler = function () {
            var _this = this;
            if (this._popupTabHandlerBound) {
                return;
            }
            this._popupTabHandler = function (e) {
                if (!_this.shouldMoveFocusToTitle(e)) {
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                // focus title only — do not let browser Tab again
                var title = _this.popupContainer.querySelector('.e-header .e-title')
                        || _this.popupContainer.querySelector('.e-title');
                if (_this.element) {
                    _this.element.blur();
                }
                if (title) {
                    title.focus({ preventScroll: true });
                }
            };
            sfBlazorToolkit.base.EventHandler.add(this.element, 'keydown', this._popupTabHandler, this);
            this._popupTabHandlerBound = true;
        };

        // Picker-owned policy for a keydown on the input while the calendar is open: true only for a forward Tab
        // that starts on the input. Shift+Tab and Tab with the calendar closed are left to the browser.
        SfDatePicker.prototype.shouldMoveFocusToTitle = function (e) {
            if (!this.popupContainer) {
                return false;
            }
            if (e.key !== 'Tab' || e.shiftKey) {
                return false;
            }
            return document.activeElement === this.element;
        };

        SfDatePicker.prototype.unbindPopupTabHandler = function () {
            if (this._popupTabHandlerBound && this._popupTabHandler) {
                sfBlazorToolkit.base.EventHandler.remove(this.element, 'keydown', this._popupTabHandler);
                this._popupTabHandler = null;
                this._popupTabHandlerBound = false;
            }
        };
        SfDatePicker.prototype.destroy = function () {
            this.unbindPopupTabHandler();
            this.containerElement = null;
            this.element = null;
            if (this.enableMask) {
                this.maskObj.destroy();
                this.maskObj = null;
            }
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            window.sfBlazorToolkit.base.disposeWindowsInstance(this.dataId);
        };
        SfDatePicker.prototype.removeFloatLabelSize = function () {
            if (this.containerElement) {
                var floatLabel = this.containerElement.querySelector('.e-float-text');
                if (!sfBlazorToolkit.base.isNullOrUndefined(floatLabel)) {
                    floatLabel.style.width = '';
                }
            }
        };
        return SfDatePicker;
    }());
    // tslint:disable

    // Expose internal constructor so exported functions can create and use instances
    return { SfDatePicker: SfDatePicker };

}());

/**
 * Initializes a DatePicker instance.
 * @param {string} dataId - Unique instance id
 * @param {HTMLElement} containerElement - The container element
 * @param {HTMLElement} element - The input element
 * @param {any} dotnetRef - DotNet reference for callbacks
 * @param {Object} options - Initialization options
 * @returns {Object|{currentMaskFormat:null,inputElementValue:any}} - Mask info or defaults
 */
export function initialize(dataId, containerElement, element, dotnetRef, options) {
    if (element && dataId) {
        var instance = new DatePickerInternal.SfDatePicker(dataId, containerElement, element, dotnetRef, options);
        instance.initialize();
        if (!sfBlazorToolkit.base.isNullOrUndefined(sfBlazorToolkit.base.closest(element, 'fieldset')) && sfBlazorToolkit.base.closest(element, 'fieldset').disabled) {
            var disabled = options.disabled = true;
            instance.dotNetRef.invokeMethodAsync('UpdateFieldSetStatus', disabled);
        }
        if (options.enableMask) {
            return instance.maskObj.createMask(options);
        }
    }
    return { 'currentMaskFormat': null, 'inputElementValue': options.value };
}

/**
 * Create mask for an existing instance.
 */
export function createMask(dataId, options) {
    if (dataId && options.enableMask) {
        var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
        if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
            return instance.maskObj.createMask(options);
        }
    }
    return { 'currentMaskFormat': null, 'inputElementValue': options.value };
}

/**
 * Update current value on the instance.
 */
export function updateCurrentValue(dataId, currentValueAsString) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.maskObj.updateCurrentValue(currentValueAsString);
    }
}

export function renderTimeList(dataId, popupRootId, options, step, scrollTo) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    var listElement = document.getElementById(popupRootId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance) && listElement) {
        instance.renderTimeList(listElement, options, step, scrollTo);
    }
}

/**
 * Resolves the width required by the time-list popup when it must match its input container.
 * @param {string} dataId - Component instance identifier
 * @param {string|null} width - Optional percentage width to resolve against the input container
 * @returns {string} The resolved CSS width in pixels
 */
export function resolveTimeListPopupWidth(dataId, width) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!instance || !instance.containerElement) {
        throw new Error('Cannot resolve time-list popup width because the picker container is unavailable.');
    }
    var containerWidth = instance.containerElement.getBoundingClientRect().width;
    var popupWidth = width && width.indexOf('%') > -1
        ? containerWidth * parseFloat(width) / 100
        : containerWidth;
    return popupWidth + 'px';
}

export function renderCalendar(dataId, popupRootId, options) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        return instance.renderCalendar(popupRootId, options);
    }
    return false;
}

/**
 * Close popup for the instance.
 */
export function closePopup(dataId, closeEventArgs, options) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance) && closeEventArgs) {
        instance.closePopup(closeEventArgs, options);
    }
}

/**
 * Focus management helpers
 */
export function focusIn(dataId, isReadOnly) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        if (isReadOnly) {
            instance.element.setAttribute('readonly', 'true');
        }
        if (document.activeElement !== instance.element) {
            instance.element.focus();
        }
    }
}

export function updateScrollPosition(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.setScrollPosition();
    }
}

export function updateAriaActiveDescendant(dataId, cellId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.updateAriaActiveDescendant(cellId);
    }
}

export function focusOut(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.element.blur();
    }
}

export function moveFocusToPopup(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (sfBlazorToolkit.base.isNullOrUndefined(instance) || !instance.popupContainer) {
        return;
    }
    if (instance.element) {
        instance.element.blur();
    }
    var title = instance.popupContainer.querySelector('.e-header .e-title')
             || instance.popupContainer.querySelector('.e-title');
    if (title && typeof title.focus === 'function') {
        title.focus({ preventScroll: true });
        return;
    }
    var header = instance.popupContainer.querySelector('.e-header');
    if (header) {
        var focusable = header.querySelector(
            'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable && typeof focusable.focus === 'function') {
            focusable.focus({ preventScroll: true });
        }
    }
}

export function updateFloatLabelSize(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.updateFloatLabelSize();
    }
}

export function removeFloatLabelSize(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.removeFloatLabelSize();
    }
}

export function destroy(dataId) {
    var instance = window.sfBlazorToolkit.base.getCompInstance(dataId);
    if (!sfBlazorToolkit.base.isNullOrUndefined(instance)) {
        instance.destroy();
    }
}
