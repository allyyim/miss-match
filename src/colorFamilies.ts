const families = [
 ['black', 'Black', '#232020', /\b(black|charcoal)\b/],
 ['white', 'White & cream', '#f7f1e3', /\b(white|cream|ivory|birch)\b/],
 ['beige', 'Beige & tan', '#cbb08c', /\b(beige|oatmeal|tan|taupe|nude|camel)\b/],
 ['brown', 'Brown', '#6b4636', /\b(brown|chocolate|cacao|mocha)\b/],
 ['gray', 'Grey', '#9a9896', /\b(gray|grey|silver)\b/],
 ['red', 'Red & burgundy', '#8f2436', /\b(red|crimson|merlot|burgundy)\b/],
 ['pink', 'Pink', '#eeb6c0', /\b(pink|blush|rose)\b/],
 ['yellow', 'Yellow', '#f2d877', /\b(yellow|buttercream|gold)\b/],
 ['green', 'Green', '#8ba378', /\b(green|sage|olive)\b/],
 ['blue', 'Blue', '#4a6a94', /\b(blue|navy|denim|turquoise|teal|aqua)\b/],
 ['purple', 'Plum & purple', '#5c2e40', /\b(purple|plum|lilac|lavender)\b/]
] as const;

export function colorFamilies(color: string): string[] {
 return families.filter(([, , , pattern]) => pattern.test(color.toLowerCase())).map(([id]) => id);
}

const order = ['white','pink','red','yellow','green','blue','purple','beige','brown','gray','black'];

export function availableColors(colors: string[]) {
 const present = new Set(colors.flatMap(colorFamilies));
 return families.filter(([id]) => present.has(id)).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([id, label, swatch]) => ({id, label, swatch}));
}
