"use client";

import { Calendar, DateField, DatePicker, Label } from "@heroui/react";
import { I18nProvider } from "react-aria-components";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  GregorianCalendar,
  parseDate,
  toCalendar,
} from "@internationalized/date";

// تقویم و رقم‌ها شمسی نمایش داده می‌شود، ولی در آدرس و سرور تاریخ میلادی «YYYY-MM-DD» می‌ماند.
const PERSIAN_LOCALE = "fa-IR-u-ca-persian";

const toIsoDate = (calendarDate) =>
  toCalendar(calendarDate, new GregorianCalendar()).toString();
const toCalendarDate = (isoDate) => (isoDate ? parseDate(isoDate) : undefined);

function SingleDateField({
  label,
  calendarLabel,
  value,
  minValue,
  maxValue,
  onChange,
}) {
  return (
    <DatePicker
      className="pn-date-field"
      value={toCalendarDate(value) ?? null}
      minValue={toCalendarDate(minValue)}
      maxValue={toCalendarDate(maxValue)}
      onChange={(date) => onChange(date ? toIsoDate(date) : "")}
    >
      <Label>{label}</Label>
      <DateField.Group fullWidth>
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix>
          <DatePicker.Trigger>
            <DatePicker.TriggerIndicator />
          </DatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>

      <DatePicker.Popover className="pn-cal-popover w-[min(92vw,20rem)]" dir="rtl">
        <Calendar aria-label={calendarLabel} className="w-full overflow-hidden">
          {/* در RTL گذشته سمت راست است: «ماه قبل» راست و فلشش به راست، «ماه بعد» چپ و فلشش به چپ؛ عنوان وسط */}
          <Calendar.Header>
            <Calendar.NavButton slot="previous">
              <ChevronRight size={18} aria-hidden="true" />
            </Calendar.NavButton>
            <Calendar.Heading className="flex-1 text-center" />
            <Calendar.NavButton slot="next">
              <ChevronLeft size={18} aria-hidden="true" />
            </Calendar.NavButton>
          </Calendar.Header>
          {/* نام روزها کوتاه (ش ی د س چ پ ج)؛ نام کامل در عرض ۷ ستون روی هم می‌افتاد */}
          <Calendar.Grid weekdayStyle="narrow">
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => <Calendar.Cell date={date} />}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </DatePicker.Popover>
    </DatePicker>
  );
}
export default function DateRangeFilter({ dateFrom, dateTo, onChange }) {
  const changeFrom = (nextFrom) =>
    onChange(
      nextFrom && dateTo && nextFrom > dateTo
        ? { dateFrom: nextFrom, dateTo: nextFrom }
        : { dateFrom: nextFrom },
    );

  const changeTo = (nextTo) =>
    onChange(
      nextTo && dateFrom && nextTo < dateFrom
        ? { dateFrom: nextTo, dateTo: nextTo }
        : { dateTo: nextTo },
    );

  return (
    <I18nProvider locale={PERSIAN_LOCALE}>
      <SingleDateField
        label="از تاریخ"
        calendarLabel="انتخاب تاریخ شروع"
        value={dateFrom}
        maxValue={dateTo}
        onChange={changeFrom}
      />
      <SingleDateField
        label="تا تاریخ"
        calendarLabel="انتخاب تاریخ پایان"
        value={dateTo}
        minValue={dateFrom}
        onChange={changeTo}
      />
    </I18nProvider>
  );
}
