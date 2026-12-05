import { AppWindow, CodeXml, Cpu, Globe, Laptop, Lightbulb, Network, Printer, Smartphone, Store, Wrench, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  wrench: Wrench,
  cpu: Cpu,
  code: CodeXml,
  network: Network,
  smartphone: Smartphone,
  globe: Globe,
  app: AppWindow,
  lightbulb: Lightbulb,
  printer: Printer,
  store: Store,
}

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Laptop
  return <Icon className={className} aria-hidden />
}
