import {
  BookOpen, Calendar, CalendarDays, Camera, Clock, Coffee, Download, Droplet, Dumbbell,
  ExternalLink, Feather, FileText, Flame, Flower, Flower2, Footprints, Gem, Gift, Globe,
  GraduationCap, HandHeart, Headphones, Heart, HeartHandshake, Infinity as InfinityIcon,
  Leaf, Link as LinkIcon, Mail, Map, MapPin, Megaphone, MessageCircle, Moon, Mountain, Music,
  Newspaper, PersonStanding, Phone, Plane, Podcast, Shell, ShoppingBag, Smile, Sparkles,
  Sprout, Star, Sun, Sunrise, Sunset, Tag, Tent, Ticket, TreePine, Users, Video, Waves, Wind,
  type LucideIcon,
} from "lucide-react";
import {
  siApplemusic, siFacebook, siGmail, siGooglecalendar, siGooglemaps, siInstagram, siMedium,
  siPatreon, siPinterest, siSoundcloud, siSpotify, siSubstack, siTelegram, siThreads,
  siTiktok, siWaze, siWhatsapp, siX, siYoutube, siZoom,
  type SimpleIcon,
} from "simple-icons";

type IconEntry =
  | { kind: "lucide"; label: string; icon: LucideIcon }
  | { kind: "brand"; label: string; icon: SimpleIcon };

// Coleção curada. A chave é o que fica salvo em Link.icon — não renomear.
export const ICONS = {
  "brand:instagram": { kind: "brand", label: "Instagram", icon: siInstagram },
  "brand:whatsapp": { kind: "brand", label: "WhatsApp", icon: siWhatsapp },
  "brand:youtube": { kind: "brand", label: "YouTube", icon: siYoutube },
  "brand:tiktok": { kind: "brand", label: "TikTok", icon: siTiktok },
  "brand:spotify": { kind: "brand", label: "Spotify", icon: siSpotify },
  "brand:applemusic": { kind: "brand", label: "Apple Music", icon: siApplemusic },
  "brand:soundcloud": { kind: "brand", label: "SoundCloud", icon: siSoundcloud },
  "brand:facebook": { kind: "brand", label: "Facebook", icon: siFacebook },
  "brand:threads": { kind: "brand", label: "Threads", icon: siThreads },
  "brand:x": { kind: "brand", label: "X", icon: siX },
  "brand:pinterest": { kind: "brand", label: "Pinterest", icon: siPinterest },
  "brand:telegram": { kind: "brand", label: "Telegram", icon: siTelegram },
  "brand:gmail": { kind: "brand", label: "Gmail", icon: siGmail },
  "brand:googlemaps": { kind: "brand", label: "Google Maps", icon: siGooglemaps },
  "brand:waze": { kind: "brand", label: "Waze", icon: siWaze },
  "brand:googlecalendar": { kind: "brand", label: "Google Agenda", icon: siGooglecalendar },
  "brand:zoom": { kind: "brand", label: "Zoom", icon: siZoom },
  "brand:substack": { kind: "brand", label: "Substack", icon: siSubstack },
  "brand:medium": { kind: "brand", label: "Medium", icon: siMedium },
  "brand:patreon": { kind: "brand", label: "Patreon", icon: siPatreon },

  leaf: { kind: "lucide", label: "Folha", icon: Leaf },
  sprout: { kind: "lucide", label: "Broto", icon: Sprout },
  flower: { kind: "lucide", label: "Flor", icon: Flower },
  "flower-2": { kind: "lucide", label: "Flor 2", icon: Flower2 },
  "tree-pine": { kind: "lucide", label: "Árvore", icon: TreePine },
  mountain: { kind: "lucide", label: "Montanha", icon: Mountain },
  waves: { kind: "lucide", label: "Ondas", icon: Waves },
  wind: { kind: "lucide", label: "Vento", icon: Wind },
  droplet: { kind: "lucide", label: "Gota", icon: Droplet },
  flame: { kind: "lucide", label: "Chama", icon: Flame },
  shell: { kind: "lucide", label: "Concha", icon: Shell },
  feather: { kind: "lucide", label: "Pena", icon: Feather },
  sun: { kind: "lucide", label: "Sol", icon: Sun },
  sunrise: { kind: "lucide", label: "Nascer do sol", icon: Sunrise },
  sunset: { kind: "lucide", label: "Pôr do sol", icon: Sunset },
  moon: { kind: "lucide", label: "Lua", icon: Moon },
  star: { kind: "lucide", label: "Estrela", icon: Star },
  sparkles: { kind: "lucide", label: "Brilho", icon: Sparkles },
  infinity: { kind: "lucide", label: "Infinito", icon: InfinityIcon },
  gem: { kind: "lucide", label: "Joia", icon: Gem },
  heart: { kind: "lucide", label: "Coração", icon: Heart },
  "hand-heart": { kind: "lucide", label: "Mão e coração", icon: HandHeart },
  "heart-handshake": { kind: "lucide", label: "Acolhimento", icon: HeartHandshake },
  smile: { kind: "lucide", label: "Sorriso", icon: Smile },
  "person-standing": { kind: "lucide", label: "Pessoa", icon: PersonStanding },
  footprints: { kind: "lucide", label: "Pegadas", icon: Footprints },
  dumbbell: { kind: "lucide", label: "Treino", icon: Dumbbell },
  users: { kind: "lucide", label: "Grupo", icon: Users },
  "graduation-cap": { kind: "lucide", label: "Formação", icon: GraduationCap },
  "book-open": { kind: "lucide", label: "Livro", icon: BookOpen },
  calendar: { kind: "lucide", label: "Calendário", icon: Calendar },
  "calendar-days": { kind: "lucide", label: "Agenda", icon: CalendarDays },
  clock: { kind: "lucide", label: "Relógio", icon: Clock },
  "map-pin": { kind: "lucide", label: "Local", icon: MapPin },
  map: { kind: "lucide", label: "Mapa", icon: Map },
  tent: { kind: "lucide", label: "Retiro", icon: Tent },
  plane: { kind: "lucide", label: "Viagem", icon: Plane },
  ticket: { kind: "lucide", label: "Ingresso", icon: Ticket },
  gift: { kind: "lucide", label: "Presente", icon: Gift },
  tag: { kind: "lucide", label: "Promoção", icon: Tag },
  "shopping-bag": { kind: "lucide", label: "Loja", icon: ShoppingBag },
  megaphone: { kind: "lucide", label: "Anúncio", icon: Megaphone },
  music: { kind: "lucide", label: "Música", icon: Music },
  headphones: { kind: "lucide", label: "Fones", icon: Headphones },
  podcast: { kind: "lucide", label: "Podcast", icon: Podcast },
  video: { kind: "lucide", label: "Vídeo", icon: Video },
  camera: { kind: "lucide", label: "Câmera", icon: Camera },
  newspaper: { kind: "lucide", label: "Notícias", icon: Newspaper },
  "file-text": { kind: "lucide", label: "Documento", icon: FileText },
  download: { kind: "lucide", label: "Download", icon: Download },
  coffee: { kind: "lucide", label: "Café", icon: Coffee },
  mail: { kind: "lucide", label: "E-mail", icon: Mail },
  phone: { kind: "lucide", label: "Telefone", icon: Phone },
  "message-circle": { kind: "lucide", label: "Mensagem", icon: MessageCircle },
  globe: { kind: "lucide", label: "Site", icon: Globe },
  link: { kind: "lucide", label: "Link", icon: LinkIcon },
  "external-link": { kind: "lucide", label: "Link externo", icon: ExternalLink },
} satisfies Record<string, IconEntry>;

export type IconKey = keyof typeof ICONS;

export const ICON_KEYS = Object.keys(ICONS) as IconKey[];

export function isIconKey(value: string): value is IconKey {
  return value in ICONS;
}

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  if (!isIconKey(name)) return null;
  const entry: IconEntry = ICONS[name];
  if (entry.kind === "lucide") {
    const Lucide = entry.icon;
    return <Lucide size={size} className={className} aria-hidden />;
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d={entry.icon.path} />
    </svg>
  );
}
