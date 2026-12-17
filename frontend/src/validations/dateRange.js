import * as yup from 'yup';

function validDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export const dateRangeSchema = yup.object({
  from: yup.string().test('date', 'Enter a valid start date.', validDate),
  to: yup.string().test('date', 'Enter a valid end date.', validDate)
    .test('order', 'End date must be on or after the start date.', function (value) {
      return !value || !this.parent.from || value >= this.parent.from;
    })
});
