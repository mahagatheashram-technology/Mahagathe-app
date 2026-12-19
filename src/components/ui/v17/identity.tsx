import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Icon } from '../Icon';
import { Button } from './controls';
import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Space as S } from '@/theme/tokens';

const AVATAR = 56; const AVATAR_TEXT = 24;
/** Profile header: avatar initial, name, phone or "On this phone only", and a small Edit button. */
/** The round maroon avatar: the account photo when there is one, else the name's letter, else a person glyph. */
export function Avatar({ size, textSize, iconSize, initial, photoUrl }: { size: number; textSize: number; iconSize: number; initial: string; photoUrl?: string | null }) {
  const { colors } = useTheme(); const [broken, setBroken] = useState<string | null>(null);
  const letter = initial.trim().slice(0, 1);
  const photo = photoUrl && photoUrl !== broken ? photoUrl : null;
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: R.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.avatarBg }}>
    {photo ? <Image source={{ uri: photo }} style={{ width: size, height: size }} onError={() => setBroken(photo)} />
      : letter ? <T variant="section" color={colors.avatarFg} style={{ fontFamily: fonts.serifSemibold, fontSize: textSize, lineHeight: textSize }}>{letter}</T>
        : <Icon name="person" size={iconSize} color={colors.avatarFg} strokeWidth={2} />}
  </View>;
}
export function IdentityHeader({ initial, name, sub, onEdit, photoUrl }: { initial: string; name: string; sub: string; onEdit?: () => void; photoUrl?: string | null }) {
  return <View style={styles.row}>
    <Avatar size={AVATAR} textSize={AVATAR_TEXT} iconSize={AVATAR_TEXT} initial={initial} photoUrl={photoUrl} />
    <View style={styles.copy}><T variant="title" numberOfLines={1}>{name}</T><T variant="meta">{sub}</T></View>
    {onEdit ? <Button label="Edit" kind="secondary" size="small" accessibilityLabel="Edit your name" onPress={onEdit} /> : null}
  </View>;
}
const styles = StyleSheet.create({
  row: { paddingTop: S.header, paddingHorizontal: S.gutter, flexDirection: 'row', alignItems: 'center', gap: S.input },
  copy: { flex: 1, minWidth: 0 },
});
