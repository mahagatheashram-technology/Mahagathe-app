import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/ui/v17';

/** The real navigator is the v17 tab bar: Home, Practice, Wisdom, Sangha. */
export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} backBehavior="history" screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="practice" />
      <Tabs.Screen name="wisdom" />
      <Tabs.Screen name="sangha" />
    </Tabs>
  );
}
