import { ImageSourcePropType } from "react-native";

export interface BirdData {
  name: string;
  offset: number;
  image: ImageSourcePropType | null;
  description: string;
}

export const birdTimeline: BirdData[] = [
  {
    name: "Gartenrotschwanz",
    offset: -80,
    image: require("../assets/images/Gartenrotschwanz.png"),
    description:
      "Der Gartenrotschwanz ist ein Zugvogel, der mit seinem melodischen Gesang die Morgenparade eröffnet.",
  },
  {
    name: "Hausrotschwanz",
    offset: -70,
    image: null,
    description:
      "Der Hausrotschwanz singt von Kaminen und First – sein Lied ist rasch und zwitschernd wie beim Rotkehlchen.",
  },
  {
    name: "Rauchschwalbe",
    offset: -60,
    image: null,
    description:
      "Die Rauchschwalbe ist berühmt für ihre akrobatischen Flugmanöver und ihren zwitschernden Schwarm-Gesang.",
  },
  {
    name: "Singdrossel",
    offset: -55,
    image: null,
    description:
      "Die Singdrossel ist berühmt für ihre wiederholten Strophen – jeder Vers wird mindestens dreimal gesungen.",
  },
  {
    name: "Kuckuck",
    offset: -50,
    image: null,
    description:
      "Der Kuckuck ist ein berühmter Parasit – er legt seine Eier in fremde Nester und ruft seinen Namen.",
  },
  {
    name: "Rotkehlchen",
    offset: -50,
    image: require("../assets/images/Rotkehlchen.png"),
    description:
      "Das Rotkehlchen mit seiner roten Brust ist das Nationalsymbol Großbritanniens und singt fast das ganze Jahr.",
  },
  {
    name: "Amsel",
    offset: -45,
    image: require("../assets/images/Amsel.png"),
    description:
      "Die schwarze Amsel mit ihrem flötenden Gesang ist eine der häufigsten und beliebtesten Vogelarten.",
  },
  {
    name: "Goldammer",
    offset: -45,
    image: null,
    description:
      "Die Goldammer ist ein Sänger aus offenem Gelände, ihr Lied klingt wie 'did-did-did-diiii'.",
  },
  {
    name: "Mönchsgrasmücke",
    offset: -45,
    image: null,
    description:
      "Die Mönchsgrasmücke ist ein meisterhafter Sänger mit einer melodischen und abwechslungsreichen Stimme.",
  },
  {
    name: "Zaunkönig",
    offset: -40,
    image: null,
    description:
      "Der winzige Zaunkönig ist einer der lautesten Vögel Europas – eine ganz laute Stimme in kleinem Körper.",
  },
  {
    name: "Zilpzalp",
    offset: -35,
    image: null,
    description:
      "Der kleine Zilpzalp ist ein Langstreckenzieher und singt seinen Namen – 'Zilp-zalp' – endlos wiederholt.",
  },
  {
    name: "Blaumeise",
    offset: -35,
    image: require("../assets/images/Blaumeise.png"),
    description:
      "Die zierliche Blaumeise mit ihrer blauen Kappe ist eine der ersten Arten, die morgens zu singen beginnt.",
  },
  {
    name: "Kohlmeise",
    offset: -30,
    image: require("../assets/images/Kohlmeise.png"),
    description:
      "Die Kohlmeise ist eine intelligente und anpassungsfähige Art – ihr Ruf klingt wie 'Zizindada-zizindada'.",
  },
  {
    name: "Fitis",
    offset: -22,
    image: null,
    description:
      "Der Fitis ist dem Zilpzalp sehr ähnlich, aber sein Lied ist melodischer und fällt nicht im Rhythmus.",
  },
  {
    name: "Stieglitz",
    offset: -20,
    image: null,
    description:
      "Der bunte Stieglitz mit seinen roten, schwarzen und weißen Flügelmustern singt ein zart zwitscherndes Lied.",
  },
  {
    name: "Star",
    offset: -15,
    image: require("../assets/images/Star.png"),
    description:
      "Der Star ist ein großartiger Imitator und ahmt andere Vogelarten mit erstaunlicher Genauigkeit nach.",
  },
  {
    name: "Grünfink",
    offset: -15,
    image: null,
    description:
      "Der Grünfink mit seinen gelben Flügelflecken ist ein geselliger Vogel, der gerne in Trupps singt.",
  },
  {
    name: "Buchfink",
    offset: -10,
    image: null,
    description:
      "Der Buchfink mit seinen violetten Flügeln singt ein bekanntes Lied, das wie 'Bis hier her und nicht weiter' klingt.",
  },
  {
    name: "Spatz",
    offset: 0,
    image: require("../assets/images/Spatz.png"),
    description:
      "Der Spatz, auch Haussperling genannt, ist ein häufiger Stadtvogel mit einem einfachen, aber fröhlichen Gesang.",
  },
];
