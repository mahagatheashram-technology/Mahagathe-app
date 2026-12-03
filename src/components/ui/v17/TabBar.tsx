import { type BottomTabBarProps } from 'expo-router/js-tabs';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '../Icon';
import { T } from './Text';
import { PlaceSurface, useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S, type Place } from '@/theme/tokens';

const tabs = [
  { label: 'Home', name: 'index', path: '/' as const, icon: 'home', place: 'home' },
  { label: 'Practice', name: 'practice', path: '/practice' as const, icon: 'lampi', place: 'practice' },
  { label: 'Wisdom', name: 'wisdom', path: '/wisdom' as const, icon: 'leafi', place: 'wisdom' },
  { label: 'Sangha', name: 'sangha', path: '/sangha' as const, icon: 'people', place: 'sangha' },
] satisfies { label: string; name: string; path: '/' | '/practice' | '/wisdom' | '/sangha'; icon: IconName; place: Place }[];
export type TabName = typeof tabs[number]['label'];
/** Pass directly to Expo Router's Tabs tabBar prop, or use standalone in a Screen. */
export function TabBar(props: Partial<BottomTabBarProps> & { active?: TabName; onSelect?: (tab: TabName) => void }) {
  const pathname = usePathname();
  const isSelected = (tab: typeof tabs[number]) => props.active ? props.active === tab.label : props.state ? props.state.routes[props.state.index]?.name === tab.name : pathname === tab.path;
  // The bar takes the ground of the current tab's room, so there is no seam above or below it.
  return <PlaceSurface place={tabs.find(isSelected)?.place ?? 'none'}><TabBarBody {...props} isSelected={isSelected} /></PlaceSurface>;
}
function TabBarBody({ isSelected, ...props }: Partial<BottomTabBarProps> & { active?: TabName; onSelect?: (tab: TabName) => void; isSelected: (tab: typeof tabs[number]) => boolean }) {
  const { colors } = useTheme(); const router = useRouter(); const insets = useSafeAreaInsets();
  // The mock's 18 pt bottom pad already stands in for the home indicator, so trim the inset instead of adding it on top.
  const bottom = Math.max(insets.bottom - Z.tabInsetTrim, Z.tabPadMin);
  return <View accessibilityRole="tablist" style={[styles.bar, { height: Z.tabTop + Z.tabContent + bottom, paddingBottom: bottom, backgroundColor: colors.ground, borderTopColor: colors.hairline }]}>
    {tabs.map(tab => {
      const route = props.state?.routes.find(route => route.name === tab.name);
      const selected = isSelected(tab);
      const ink = selected ? colors.redText : colors.faint;
      return <Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected }} aria-selected={selected} style={styles.tab}
        onPress={() => {
          if (props.onSelect) { props.onSelect(tab.label); return; }
          if (route && props.navigateToTab) {
            const event = props.emitter?.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!selected && !event?.defaultPrevented) props.navigateToTab(route.key);
          } else router.navigate(tab.path);
        }} onLongPress={() => { if (route) props.emitter?.emit({ type: 'tabLongPress', target: route.key }); }}>
        <Icon name={tab.icon} size={Z.tabIcon} color={ink} strokeWidth={selected ? 2 : 1.6} />
        <T variant="caption" color={ink} style={{ fontFamily: selected ? fonts.uiSemibold : fonts.uiMedium }}>{tab.label}</T>
      </Pressable>;
    })}
  </View>;
}
const styles = StyleSheet.create({ bar: { flexDirection: 'row', borderTopWidth: Z.border, flexShrink: 0 }, tab: { flex: 1, minHeight: Z.touch, alignItems: 'center', gap: S.xxs, paddingTop: Z.tabTop } });
