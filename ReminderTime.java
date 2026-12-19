package local.teochew.study;
import java.time.*;
final class ReminderTime {
    static long next(long now, ZoneId zone, int minutes) {
        ZonedDateTime here = Instant.ofEpochMilli(now).atZone(zone);
        LocalDate date = here.toLocalDate();
        LocalTime time = LocalTime.of(minutes / 60, minutes % 60);
        ZonedDateTime candidate = date.atTime(time).atZone(zone);
        if (!candidate.isAfter(here)) candidate = date.plusDays(1).atTime(time).atZone(zone);
        return candidate.toInstant().toEpochMilli();
    }
}
