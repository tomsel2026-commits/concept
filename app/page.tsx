"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  BarChart3, Bell, Bookmark, ChevronDown, ChevronRight, Heart, History,
  Layers, Lightbulb, Map as MapIcon, MapPin, MessageCircle, Newspaper,
  Pencil, Send, Settings, Share2, SquareMenu, Users, UserRound, X,
} from "lucide-react";

const countries = [
  { id: "us", name: "США" },
  { id: "de", name: "Германия" },
  { id: "jp", name: "Япония" },
  { id: "gp", name: "Гваделупа" },
] as const;

type Country = (typeof countries)[number];
const countryKey = "concept.activityCountry";

const activities = [
  { label: "Публикации", Icon: Pencil },
  { label: "Комментарии", Icon: MessageCircle },
  { label: "Закладки", Icon: Bookmark },
  { label: "Оценки", Icon: Heart },
  { label: "История", Icon: History },
];

const news = [
  { title: "Обновление платформы", summary: "Новые возможности и улучшения.", date: "12 дек", y: 559 },
  { title: "Развитие сообщества", summary: "Итоги прошедшего месяца.", date: "10 дек", y: 659 },
  { title: "Планы на будущее", summary: "Что мы готовим дальше.", date: "5 дек", y: 759 },
];

const stats = [
  { label: "Подписчики", value: "1 248", Icon: Users },
  { label: "Публикации", value: "37", Icon: SquareMenu },
  { label: "Комментарии", value: "256", Icon: MessageCircle },
];

function Artwork({ x, y, width, height, className }: {
  x: number; y: number; width: number; height: number; className?: string;
}) {
  const crop = {
    "--crop-ratio": width / height,
    "--image-width": `${1672 / width * 100}%`,
    "--image-left": `${-x / width * 100}%`,
    "--image-top": `${-y / height * 100}%`,
  } as CSSProperties;

  return (
    <div className={`artwork ${className || ""}`} style={crop} aria-hidden="true">
      {/* The supplied design is the source for the decorative scenes. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/concept-art.png`} alt="" />
    </div>
  );
}

function Avatar() {
  return <span className="avatar" aria-hidden="true"><UserRound fill="currentColor" /></span>;
}

function Flag({ country }: { country: Country["id"] }) {
  return <span className={`flag flag-${country}`} aria-hidden="true" />;
}

export default function Home() {
  const [country, setCountry] = useState<Country>();
  const dialog = useRef<HTMLDialogElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(countryKey);
      setCountry(countries.find(({ id }) => id === saved));
    } catch {
      // A blocked storage preference still allows selection on this page.
    }
  }, []);

  function chooseCountry(choice: Country) {
    setCountry(choice);
    try {
      localStorage.setItem(countryKey, choice.id);
    } catch {
      // Keep the selected country in the current session.
    }
    dialog.current?.close();
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">LOGO</span>
          <nav className="main-nav" aria-label="Главное меню">
            <a href="./" aria-current="page">Главная</a>
            <span>Моя страница</span>
            <span>Сообщения</span>
            <span>Настройки</span>
          </nav>
          <div className="top-tools" aria-hidden="true">
            <span className="bell"><Bell /></span><Avatar /><ChevronDown />
          </div>
        </div>
      </header>

      <main className="dashboard">
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel account" aria-labelledby="account-heading">
            <div className="account-heading">
              <Avatar />
              <div className="min-w-0">
                <h1 id="account-heading">Мой аккаунт</h1>
                <p className="account-country" aria-live="polite">
                  {country && <><Flag country={country.id} /><span>{country.name}</span></>}
                </p>
              </div>
              <span className="settings"><Settings />Настройки</span>
            </div>
            <h2 className="activity-heading">Моя активность</h2>
            <ul className="activity-list" aria-label="Моя активность">
              {activities.map(({ label, Icon }) => (
                <li key={label}><Icon aria-hidden="true" /><span>{label}</span></li>
              ))}
            </ul>
          </section>

          <section className="panel news" aria-labelledby="news-heading">
            <h2 className="section-heading" id="news-heading"><Newspaper />Свежие новости</h2>
            <ul>
              {news.map((item) => (
                <li className="news-item" key={item.title}>
                  <Artwork x={62} y={item.y} width={192} height={85} className="news-photo" />
                  <div className="news-copy"><h3>{item.title}</h3><p>{item.summary}</p></div>
                  <span className="news-date">{item.date}</span><ChevronRight className="chevron" aria-hidden="true" />
                </li>
              ))}
            </ul>
            <span className="all-news">Все новости <ChevronRight aria-hidden="true" /></span>
          </section>
        </div>

        <div className="grid min-w-0 content-start gap-5">
          <section className="panel maps" aria-label="Карты проекта">
            <Artwork x={1287} y={99} width={356} height={346} className="map-art" />
            <div className="map-list">
              <button ref={mapButton} className="map-item" type="button"
                aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                <MapIcon aria-hidden="true" /><span>Карта мира</span><ChevronRight aria-hidden="true" />
              </button>
              <div className="map-item"><Layers aria-hidden="true" /><span>Карта тем</span><ChevronRight aria-hidden="true" /></div>
              <div className="map-item"><Lightbulb aria-hidden="true" /><span>Карта идей</span><ChevronRight aria-hidden="true" /></div>
            </div>
          </section>

          <section className="panel stats" aria-labelledby="stats-heading">
            <h2 className="section-heading" id="stats-heading"><BarChart3 />Где я сейчас</h2>
            <div className="stats-content">
              <dl>
                {stats.map(({ label, value, Icon }) => (
                  <div className="stat-row" key={label}>
                    <dt><Icon aria-hidden="true" />{label}</dt><dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="chart" aria-hidden="true">
                {[14, 26, 34, 47, 44, 61, 61, 79, 95].map((height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
          </section>

          <section className="panel contacts" aria-labelledby="contacts-heading">
            <h2 className="section-heading" id="contacts-heading"><Share2 />Контакты</h2>
            <ul>
              <li><i className="social telegram"><Send /></i>Telegram</li>
              <li><i className="social instagram"><span>◎</span></i>Instagram</li>
              <li><i className="social facebook">f</i>Facebook</li>
              <li><i className="social youtube">▶</i>YouTube</li>
            </ul>
          </section>
        </div>
      </main>

      <dialog ref={dialog} className="country-dialog panel" aria-labelledby="country-title"
        onClose={() => mapButton.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget && !event.nativeEvent.composedPath().some(
            (item) => item instanceof HTMLElement && item.classList.contains("country-dialog-content"),
          )) event.currentTarget.close();
        }}>
        <div className="country-dialog-content">
          <div className="dialog-header">
            <h2 id="country-title"><MapIcon aria-hidden="true" />Карта мира</h2>
            <button type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <p id="country-prompt">Выберите страну, где будете вести активность.</p>
          <ul aria-labelledby="country-prompt">
            {countries.map((choice) => (
              <li key={choice.id}>
                <button type="button" aria-pressed={country?.id === choice.id} onClick={() => chooseCountry(choice)}>
                  <Flag country={choice.id} />{choice.name}<MapPin aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}

