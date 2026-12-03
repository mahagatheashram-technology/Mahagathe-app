import { StyleSheet, View } from 'react-native';

import { Icon } from '../Icon';
import { Button } from './controls';
import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Space as S } from '@/theme/tokens';

const AVATAR = 56; const AVATAR_TEXT = 24;
/** Profile header: avatar initial, name, phone or "On this phone only", and a small Edit button. */
export function IdentityHeader({ initial, name, sub, onEdit }: { initial: string; name: string; sub: string; onEdit?: () => void }) {
  const { colors } = useTheme();
  return <View style={styles.row}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.avatar, { backgroundColor: colors.avatarBg }]}>
      {initial.trim()
        ? <T variant="section" color={colors.avatarFg} style={{ fontFamily: fonts.serifSemibold, fontSize: AVATAR_TEXT, lineHeight: AVATAR_TEXT }}>{initial.trim().slice(0, 1)}</T>
        : <Icon name="person" size={AVATAR_TEXT} color={colors.avatarFg} strokeWidth={2} />}
    </View>
    <View style={styles.copy}><T variant="title" numberOfLines={1}>{name}</T><T variant="meta">{sub}</T></View>
    {onEdit ? <Button label="Edit" kind="secondary" size="small" accessibilityLabel="Edit your name" onPress={onEdit} /> : null}
  </View>;
}
const styles = StyleSheet.create({
  row: { paddingTop: S.header, paddingHorizontal: S.gutter, flexDirection: 'row', alignItems: 'center', gap: S.input },
  avatar: { width: AVATAR, height: AVATAR, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0 },
});
