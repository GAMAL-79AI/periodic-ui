/*
 * Periodic UI: element data.
 * Z | symbol | name | standard atomic weight ([..] = mass number of the most stable isotope) |
 * category | state at 20 °C (s, l, g, ? = unknown) | Pauling electronegativity (blank = none) |
 * reference colour (Jmol/CPK convention, with real-world colour for a few visibly coloured elements)
 *
 * Categories: am alkali metal, ae alkaline earth metal, tm transition metal, pt post-transition metal,
 * md metalloid, nm reactive nonmetal, hl halogen, ng noble gas, la lanthanide, ac actinide.
 */
(function (root) {
  const RAW = `1|H|Hydrogen|1.008|nm|g|2.20|FFFFFF
2|He|Helium|4.0026|ng|g||D9FFFF
3|Li|Lithium|6.94|am|s|0.98|CC80FF
4|Be|Beryllium|9.0122|ae|s|1.57|C2FF00
5|B|Boron|10.81|md|s|2.04|FFB5B5
6|C|Carbon|12.011|nm|s|2.55|909090
7|N|Nitrogen|14.007|nm|g|3.04|3050F8
8|O|Oxygen|15.999|nm|g|3.44|FF0D0D
9|F|Fluorine|18.998|hl|g|3.98|D9D36C
10|Ne|Neon|20.180|ng|g||FF5A36
11|Na|Sodium|22.990|am|s|0.93|AB5CF2
12|Mg|Magnesium|24.305|ae|s|1.31|8AFF00
13|Al|Aluminium|26.982|pt|s|1.61|BFA6A6
14|Si|Silicon|28.085|md|s|1.90|F0C8A0
15|P|Phosphorus|30.974|nm|s|2.19|FF8000
16|S|Sulfur|32.06|nm|s|2.58|E6D32E
17|Cl|Chlorine|35.45|hl|g|3.16|B5D94A
18|Ar|Argon|39.95|ng|g||80D1E3
19|K|Potassium|39.098|am|s|0.82|8F40D4
20|Ca|Calcium|40.078|ae|s|1.00|3DFF00
21|Sc|Scandium|44.956|tm|s|1.36|E6E6E6
22|Ti|Titanium|47.867|tm|s|1.54|BFC2C7
23|V|Vanadium|50.942|tm|s|1.63|A6A6AB
24|Cr|Chromium|51.996|tm|s|1.66|8A99C7
25|Mn|Manganese|54.938|tm|s|1.55|9C7AC7
26|Fe|Iron|55.845|tm|s|1.83|E06633
27|Co|Cobalt|58.933|tm|s|1.88|F090A0
28|Ni|Nickel|58.693|tm|s|1.91|50D050
29|Cu|Copper|63.546|tm|s|1.90|B87333
30|Zn|Zinc|65.38|tm|s|1.65|7D80B0
31|Ga|Gallium|69.723|pt|s|1.81|C28F8F
32|Ge|Germanium|72.630|md|s|2.01|668F8F
33|As|Arsenic|74.922|md|s|2.18|BD80E3
34|Se|Selenium|78.971|nm|s|2.55|FFA100
35|Br|Bromine|79.904|hl|l|2.96|8B2A1A
36|Kr|Krypton|83.798|ng|g|3.00|5CB8D1
37|Rb|Rubidium|85.468|am|s|0.82|702EB0
38|Sr|Strontium|87.62|ae|s|0.95|00FF00
39|Y|Yttrium|88.906|tm|s|1.22|94FFFF
40|Zr|Zirconium|91.224|tm|s|1.33|94E0E0
41|Nb|Niobium|92.906|tm|s|1.6|73C2C9
42|Mo|Molybdenum|95.95|tm|s|2.16|54B5B5
43|Tc|Technetium|[98]|tm|s|1.9|3B9E9E
44|Ru|Ruthenium|101.07|tm|s|2.2|248F8F
45|Rh|Rhodium|102.91|tm|s|2.28|0A7D8C
46|Pd|Palladium|106.42|tm|s|2.20|006985
47|Ag|Silver|107.87|tm|s|1.93|C0C0C0
48|Cd|Cadmium|112.41|tm|s|1.69|FFD98F
49|In|Indium|114.82|pt|s|1.78|A67573
50|Sn|Tin|118.71|pt|s|1.96|668080
51|Sb|Antimony|121.76|md|s|2.05|9E63B5
52|Te|Tellurium|127.60|md|s|2.1|D47A00
53|I|Iodine|126.90|hl|s|2.66|5B2C83
54|Xe|Xenon|131.29|ng|g|2.6|429EB0
55|Cs|Caesium|132.91|am|s|0.79|E6C35C
56|Ba|Barium|137.33|ae|s|0.89|00C900
57|La|Lanthanum|138.91|la|s|1.10|70D4FF
58|Ce|Cerium|140.12|la|s|1.12|FFFFC7
59|Pr|Praseodymium|140.91|la|s|1.13|D9FFC7
60|Nd|Neodymium|144.24|la|s|1.14|C7FFC7
61|Pm|Promethium|[145]|la|s|1.13|A3FFC7
62|Sm|Samarium|150.36|la|s|1.17|8FFFC7
63|Eu|Europium|151.96|la|s|1.2|61FFC7
64|Gd|Gadolinium|157.25|la|s|1.2|45FFC7
65|Tb|Terbium|158.93|la|s|1.1|30FFC7
66|Dy|Dysprosium|162.50|la|s|1.22|1FFFC7
67|Ho|Holmium|164.93|la|s|1.23|00FF9C
68|Er|Erbium|167.26|la|s|1.24|00E675
69|Tm|Thulium|168.93|la|s|1.25|00D452
70|Yb|Ytterbium|173.05|la|s|1.1|00BF38
71|Lu|Lutetium|174.97|la|s|1.27|00AB24
72|Hf|Hafnium|178.49|tm|s|1.3|4DC2FF
73|Ta|Tantalum|180.95|tm|s|1.5|4DA6FF
74|W|Tungsten|183.84|tm|s|2.36|2194D6
75|Re|Rhenium|186.21|tm|s|1.9|267DAB
76|Os|Osmium|190.23|tm|s|2.2|266696
77|Ir|Iridium|192.22|tm|s|2.20|175487
78|Pt|Platinum|195.08|tm|s|2.28|D0D0E0
79|Au|Gold|196.97|tm|s|2.54|E8B923
80|Hg|Mercury|200.59|tm|l|2.00|B8B8D0
81|Tl|Thallium|204.38|pt|s|1.62|A6544D
82|Pb|Lead|207.2|pt|s|2.33|575961
83|Bi|Bismuth|208.98|pt|s|2.02|9E4FB5
84|Po|Polonium|[209]|pt|s|2.0|AB5C00
85|At|Astatine|[210]|hl|s|2.2|754F45
86|Rn|Radon|[222]|ng|g|2.2|428296
87|Fr|Francium|[223]|am|s|0.79|420066
88|Ra|Radium|[226]|ae|s|0.9|007D00
89|Ac|Actinium|[227]|ac|s|1.1|70ABFA
90|Th|Thorium|232.04|ac|s|1.3|00BAFF
91|Pa|Protactinium|231.04|ac|s|1.5|00A1FF
92|U|Uranium|238.03|ac|s|1.38|008FFF
93|Np|Neptunium|[237]|ac|s|1.36|0080FF
94|Pu|Plutonium|[244]|ac|s|1.28|006BFF
95|Am|Americium|[243]|ac|s|1.3|545CF2
96|Cm|Curium|[247]|ac|s|1.3|785CE3
97|Bk|Berkelium|[247]|ac|s|1.3|8A4FE3
98|Cf|Californium|[251]|ac|s|1.3|A136D4
99|Es|Einsteinium|[252]|ac|s|1.3|B31FD4
100|Fm|Fermium|[257]|ac|?|1.3|B31FBA
101|Md|Mendelevium|[258]|ac|?|1.3|B30DA6
102|No|Nobelium|[259]|ac|?|1.3|BD0D87
103|Lr|Lawrencium|[266]|ac|?|1.3|C70066
104|Rf|Rutherfordium|[267]|tm|?||CC0059
105|Db|Dubnium|[268]|tm|?||D1004F
106|Sg|Seaborgium|[269]|tm|?||D90045
107|Bh|Bohrium|[270]|tm|?||E00038
108|Hs|Hassium|[269]|tm|?||E6002E
109|Mt|Meitnerium|[278]|tm|?||EB0026
110|Ds|Darmstadtium|[281]|tm|?||F0001F
111|Rg|Roentgenium|[282]|tm|?||F20A1A
112|Cn|Copernicium|[285]|tm|?||F51414
113|Nh|Nihonium|[286]|pt|?||F71E10
114|Fl|Flerovium|[289]|pt|?||F9280C
115|Mc|Moscovium|[290]|pt|?||FA3308
116|Lv|Livermorium|[293]|pt|?||FB3D05
117|Ts|Tennessine|[294]|hl|?||FC4703
118|Og|Oganesson|[294]|ng|?||FD5200`;

  const CATEGORY_NAMES = {
    am: 'Alkali metal', ae: 'Alkaline earth metal', tm: 'Transition metal', pt: 'Post-transition metal',
    md: 'Metalloid', nm: 'Reactive nonmetal', hl: 'Halogen', ng: 'Noble gas', la: 'Lanthanide', ac: 'Actinide'
  };
  const STATE_NAMES = { s: 'Solid', l: 'Liquid', g: 'Gas', '?': 'Unknown' };

  function periodOf(z) {
    return z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7;
  }

  // Returns { group, col, row } for the standard 18-column layout with the f-block in rows 9 and 10.
  function positionOf(z) {
    const p = periodOf(z);
    if (z === 1) return { group: 1, col: 1, row: 1 };
    if (z === 2) return { group: 18, col: 18, row: 1 };
    if (p === 2 || p === 3) {
      const start = p === 2 ? 3 : 11;
      const i = z - start;
      const g = i < 2 ? i + 1 : i + 10;
      return { group: g, col: g, row: p };
    }
    if (p === 4 || p === 5) {
      const g = z - (p === 4 ? 19 : 37) + 1;
      return { group: g, col: g, row: p };
    }
    const base = p === 6 ? 55 : 87;
    const i = z - base;
    if (i < 2) return { group: i + 1, col: i + 1, row: p };
    if (i <= 16) return { group: null, col: i + 1, row: p === 6 ? 9 : 10 }; // La..Lu / Ac..Lr in cols 3..17
    const g = i - 13; // Hf (72) -> group 4
    return { group: g, col: g, row: p };
  }

  const ELEMENTS = RAW.split('\n').map((line) => {
    const [z, symbol, name, mass, cat, state, en, color] = line.split('|');
    const Z = Number(z);
    const pos = positionOf(Z);
    return {
      z: Z, symbol, name, mass, category: cat, categoryName: CATEGORY_NAMES[cat],
      state, stateName: STATE_NAMES[state], en: en === '' ? null : Number(en),
      color: '#' + color, period: periodOf(Z), group: pos.group, col: pos.col, row: pos.row,
      radioactive: Z === 43 || Z === 61 || Z >= 84,
      superheavy: Z >= 104,
      block: pos.row >= 9 ? 'f' : (pos.group <= 2 || Z === 2) ? 's' : pos.group >= 13 ? 'p' : 'd'
    };
  });

  const BY_SYMBOL = Object.fromEntries(ELEMENTS.map((e) => [e.symbol.toLowerCase(), e]));

  root.PUI = root.PUI || {};
  root.PUI.ELEMENTS = ELEMENTS;
  root.PUI.BY_SYMBOL = BY_SYMBOL;
  root.PUI.CATEGORY_NAMES = CATEGORY_NAMES;
})(typeof window !== 'undefined' ? window : globalThis);
