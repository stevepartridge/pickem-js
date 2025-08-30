import { DateTime } from 'luxon';

export const datetime = (iso) => {
  return DateTime.fromISO(iso).toFormat('MMM dd, yyyy h:mm a');
}

export const shortDatetime = (iso) => {
  const date = DateTime.fromISO(iso);
  if (!date.isValid) {
    return iso; // Return the original string if the date is invalid
  }
  if (date.hasSame(DateTime.now(), 'day')) {
    return date.toFormat('h:mm a');
  }
  if (date.diffNow().days < 7) {
    return date.toFormat('ccc h:mm a');
  }

  if (date.year === DateTime.now().year) {
    return date.toFormat('MMM dd h:mm a');
  }
  return date.toFormat('MMM dd, yyyy h:mm a');
}
