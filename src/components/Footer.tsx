import Link from "next/link";
import { IconBrick } from "@/components/art";

export default function Footer() {
  return (
    <footer className="bg-ink text-paper/80 mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-paper/10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-md bg-paper text-ink grid place-items-center">
                <IconBrick className="w-5 h-5" />
              </span>
              <span className="font-display text-2xl font-semibold text-paper">
                Кирпич<em className="text-accent">&amp;</em>Стройка
              </span>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-paper/60 max-w-sm">
              Материалы и строительство домов ~120 м² под ключ в Казани и Татарстане.
              Один заказ — одна смета — один договор.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/55 mb-5">Каталог</h4>
            <ul className="space-y-3 text-sm">
              {[
                ["Кирпич", "/catalog?cat=Кирпич"],
                ["Блоки и газобетон", "/catalog?cat=Блоки"],
                ["Сыпучие материалы", "/catalog?cat=Сыпучие материалы"],
                ["Кровля", "/catalog?cat=Кровля"],
                ["Отделка", "/catalog?cat=Отделка"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-line text-paper/70 hover:text-paper transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/55 mb-5">Услуги</h4>
            <ul className="space-y-3 text-sm">
              {[
                ["Дома под ключ", "/projects"],
                ["Калькулятор сметы", "/calculator"],
                ["Этапы строительства", "/build"],
                ["Доставка", "/delivery"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="link-line text-paper/70 hover:text-paper transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-paper/55 mb-5">Контакты</h4>
            <ul className="space-y-3 text-sm text-paper/70">
              <li>Казань, ул. Строителей, 1</li>
              <li><a href="tel:+78432000000" className="link-line hover:text-paper transition-colors">+7 (843) 200-00-00</a></li>
              <li><a href="mailto:zakaz@kirpich-stroyka.ru" className="link-line hover:text-paper transition-colors">zakaz@kirpich-stroyka.ru</a></li>
              <li className="text-paper/55">Пн–Сб · 8:00–20:00</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-paper/50">
          <p>© {new Date().getFullYear()} Кирпич&Стройка. Все права защищены.</p>
          <p>Цены на сайте не являются публичной офертой</p>
        </div>
      </div>
    </footer>
  );
}
