"use client";

import { DateField, DateRangePicker, Label, RangeCalendar } from "@heroui/react";
import { I18nProvider } from "react-aria-components";
import { GregorianCalendar, parseDate, toCalendar } from "@internationalized/date";

// تقویم و رقم‌ها شمسی نمایش داده می‌شود، ولی در آدرس و سرور تاریخ میلادی «YYYY-MM-DD» می‌ماند.
const PERSIAN_LOCALE = "fa-IR-u-ca-persian";

const toIsoDate = (calendarDate) => toCalendar(calendarDate, new GregorianCalendar()).toString();

const toRangeValue = (dateFrom, dateTo) =>
  dateFrom && dateTo ? { start: parseDate(dateFrom), end: parseDate(dateTo) } : null;

export default function DateRangeFilter({ dateFrom, dateTo, onChange }) {
  return (
    <I18nProvider locale={PERSIAN_LOCALE}>
      <DateRangePicker
        className="pn-date-range"
        aria-label="بازه‌ی تاریخ سفارش"
        value={toRangeValue(dateFrom, dateTo)}
        onChange={(range) =>
          onChange(range ? { dateFrom: toIsoDate(range.start), dateTo: toIsoDate(range.end) } : { dateFrom: "", dateTo: "" })
        }
      >
        <Label>بازه‌ی تاریخ</Label>
        <DateField.Group fullWidth>
          <DateField.Input slot="start">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DateRangePicker.RangeSeparator />
          <DateField.Input slot="end">{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DateField.Suffix>
            <DateRangePicker.Trigger>
              <DateRangePicker.TriggerIndicator />
            </DateRangePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
        <DateRangePicker.Popover>
          <RangeCalendar aria-label="انتخاب بازه‌ی تاریخ">
            <RangeCalendar.Header>
              <RangeCalendar.NavButton slot="previous" />
              <RangeCalendar.Heading />
              <RangeCalendar.NavButton slot="next" />
            </RangeCalendar.Header>
            <RangeCalendar.Grid>
              <RangeCalendar.GridHeader>
                {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
              </RangeCalendar.GridHeader>
              <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
            </RangeCalendar.Grid>
          </RangeCalendar>
        </DateRangePicker.Popover>
      </DateRangePicker>
    </I18nProvider>
  );
}
