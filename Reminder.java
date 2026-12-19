package local.teochew.study;

import android.app.*;
import android.content.*;
import java.time.ZoneId;

public class Reminder extends BroadcastReceiver {
    static final String CHANNEL = "practice";
    static final int DAILY = 1, LATER = 2, SNOOZE = 3;
    static final int FLAGS = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;

    static int minutes(Context c) {
        return c.getSharedPreferences(CHANNEL,0).getInt("minutes",-1);
    }
    static NotificationManager manager(Context c) {
        return c.getSystemService(NotificationManager.class);
    }
    static void channel(Context c) {
        manager(c).createNotificationChannel(new NotificationChannel(CHANNEL,
            "Daily practice", NotificationManager.IMPORTANCE_DEFAULT));
    }
    static boolean allowed(Context c) {
        NotificationChannel channel = manager(c).getNotificationChannel(CHANNEL);
        return manager(c).areNotificationsEnabled() &&
            (channel == null || channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
    }
    static PendingIntent broadcast(Context c, int id) {
        return PendingIntent.getBroadcast(c,id,new Intent(c,Reminder.class).putExtra("id",id),FLAGS);
    }
    static void save(Context c,int time) {
        c.getSharedPreferences(CHANNEL,0).edit().putInt("minutes",time).apply();
        manager(c).cancel(DAILY);
        c.getSystemService(AlarmManager.class).cancel(broadcast(c,LATER));
        schedule(c);
    }
    static void schedule(Context c) {
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        int time=minutes(c);
        if(time<0) alarms.cancel(broadcast(c,DAILY));
        else alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
            ReminderTime.next(System.currentTimeMillis(),ZoneId.systemDefault(),time),broadcast(c,DAILY));
    }
    static void post(Context c) {
        if (!allowed(c)) return;
        Intent open=new Intent(c,Study.class).setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        String[] greetings = {
            "Just one card? Let’s practice together.",
            "Stretch your wings with a Teochew phrase.",
            "Can you remember how to say hello?",
            "One little card is enough for today."
        };
        int index = java.time.LocalDate.now().getDayOfYear() % greetings.length;
        Notification note=new Notification.Builder(c,CHANNEL)
            .setSmallIcon(R.drawable.practice)
            .setLargeIcon(android.graphics.BitmapFactory.decodeResource(c.getResources(),R.drawable.pip))
            .setContentTitle("Pip • A minute for Teochew?")
            .setContentText(greetings[index])
            .setContentIntent(PendingIntent.getActivity(c,0,open,FLAGS))
            .setAutoCancel(true)
            .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon)null,
                "In 15 minutes",broadcast(c,SNOOZE)).build()).build();
        try { manager(c).notify(DAILY,note); } catch (SecurityException denied) { /* Permission changed. */ }
    }
    @Override public void onReceive(Context c,Intent intent) {
        if(minutes(c)<0) return;
        int id=intent.getIntExtra("id",0);
        if(id==SNOOZE) {
            manager(c).cancel(DAILY);
            c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,
                android.os.SystemClock.elapsedRealtime()+900000L,broadcast(c,LATER));
            return;
        }
        if(id!=LATER) schedule(c);
        if(id==DAILY || id==LATER) post(c);
    }
}
