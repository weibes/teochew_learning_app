package local.teochew.study;
import java.time.*;
class ReminderTimeTest {
    static void check(String now,int minutes,String expected) {
        long result=ReminderTime.next(Instant.parse(now).toEpochMilli(),ZoneId.of("America/New_York"),minutes);
        if(!Instant.ofEpochMilli(result).equals(Instant.parse(expected))) throw new AssertionError(Instant.ofEpochMilli(result));
    }
    public static void main(String[] args) {
        check("2026-01-09T13:00:00Z",540,"2026-01-09T14:00:00Z");
        check("2026-01-09T14:00:00Z",540,"2026-01-10T14:00:00Z");
        check("2026-01-09T23:01:00Z",0,"2026-01-10T05:00:00Z");
        check("2026-03-07T16:00:00Z",540,"2026-03-08T13:00:00Z");
        check("2026-03-08T06:00:00Z",150,"2026-03-08T07:30:00Z");
        check("2026-11-01T05:30:00Z",90,"2026-11-02T06:30:00Z");
    }
}
