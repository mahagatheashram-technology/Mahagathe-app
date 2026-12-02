import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';
import { v17Area } from '@/theme/tokens';

/** A drawn stand-in for the share-link QR code, as in the mock. The real code needs the link domain. */
const modules = [
  '........##.#.........', '........##.##........', '........###.#........', '........#...#........', '.........#.##........', '........##.#.........', '.........#.##........',
  '........#.##.........', '.#..#....#.##.#.#....', '#........#....##.#.##', '#.###.##....###..####', '..####......#....###.', '###########..#####...', '.........####.##..#.#',
  '............###...##.', '.............#.#####.', '.........#...#####...', '...........#.....#.#.', '.........##..###..#..', '.........#.##....#..#', '........###.###.#...#',
];
export function QrPlaceholder() {
  const { colors } = useTheme(); const { qr, qrCells } = v17Area.share; const u = qr / qrCells;
  const finder = (x: number, y: number) => <>
    <Rect x={x * u} y={y * u} width={7 * u} height={7 * u} fill={colors.text} /><Rect x={(x + 1) * u} y={(y + 1) * u} width={5 * u} height={5 * u} fill={colors.white} />
    <Rect x={(x + 2) * u} y={(y + 2) * u} width={3 * u} height={3 * u} fill={colors.text} /></>;
  return <Svg width={qr} height={qr} viewBox={`0 0 ${qr} ${qr}`} accessibilityLabel="QR code to open the riddle in the app">
    <Rect width={qr} height={qr} fill={colors.white} />
    {modules.flatMap((row, y) => [...row].map((c, x) => c === '#' ? <Rect key={`${x}-${y}`} x={x * u} y={y * u} width={u} height={u} fill={colors.text} /> : null))}
    {finder(0, 0)}{finder(14, 0)}{finder(0, 14)}
  </Svg>;
}
