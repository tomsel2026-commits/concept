"use client";

import { themes, designs, Gallery, Scene, type Theme } from "./scenery";
import { ThumbsUp, ThumbsDown, Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  BarChart3,
  Bell,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Heart,
  History,
  Layers,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Newspaper,
  Pencil,
  Send,
  Settings,
  Share2,
  SquareMenu,
  Users,
  UserRound,
  X,
} from "lucide-react";

const countries = [
  { id: "us", name: "США" },
  { id: "de", name: "Германия" },
  { id: "jp", name: "Япония" },
  { id: "gp", name: "Гваделупа" },
] as const;

type Country = (typeof countries)[number];
type Panel =
  | "Дизайн страницы"
  | "Карта мира"
  | "Карта тем"
  | "Карта идей"
  | "Аккаунты"
  | "Личная информация";
type User = {
  votes: Record<string, 1 | -1>;
  id: string;
  slot: number;
  name: string;
  country: Country["id"] | null;
  topic: number | null;
  age: number | null;
  provider: string | null;
  gender: string | null;
  education: string | null;
  race: string | null;
  occupation: string | null;
};
type Data = {
  users: User[];
  topics: { id: number; name: string }[];
  ideas: {
    id: string;
    name: string;
    country: Country["id"];
    topic: number;
    body: string;
    positive: number;
    negative: number;
  }[];
};
const details = {
  gender: "Пол",
  education: "Образование",
  race: "Раса",
  occupation: "Основная деятельность",
} as const;

const activities = [
  { label: "Публикации", Icon: Pencil },
  { label: "Комментарии", Icon: MessageCircle },
  { label: "Закладки", Icon: Bookmark },
  { label: "Оценки", Icon: Heart },
  { label: "История", Icon: History },
];

const news = [
  {
    title: "Обновление платформы",
    summary: "Новые возможности и улучшения.",
    date: "12 дек",
  },
  {
    title: "Развитие сообщества",
    summary: "Итоги прошедшего месяца.",
    date: "10 дек",
  },
  {
    title: "Планы на будущее",
    summary: "Что мы готовим дальше.",
    date: "5 дек",
  },
];

const stats = [
  { label: "Подписчики", value: "1 248", Icon: Users },
  { label: "Публикации", value: "37", Icon: SquareMenu },
  { label: "Комментарии", value: "256", Icon: MessageCircle },
];

function Avatar() {
  return (
    <span className="avatar" aria-hidden="true">
      <UserRound fill="currentColor" />
    </span>
  );
}

function Flag({ country }: { country: Country["id"] }) {
  return <span className={`flag flag-${country}`} aria-hidden="true" />;
}

export default function Home() {
  const [style, setStyle] = useState<{ theme: Theme; index: number }>({
    theme: "gothic",
    index: 0,
  });
  const { theme, index: variant } = style;
  const current = designs[theme][variant];
  useEffect(() => {
    try {
      const stored = localStorage.getItem("concept.theme") || "";
      const [family, version] = stored.split("/");
      if (Object.hasOwn(themes, family)) {
        const theme = family as Theme;
        setStyle({
          theme,
          index: Math.max(
            0,
            designs[theme].findIndex((d) => d.key === version),
          ),
        });
      }
    } catch {}
  }, []);
  function applyTheme(theme: Theme, index: number) {
    setStyle({ theme, index });
    try {
      localStorage.setItem(
        "concept.theme",
        theme + "/" + designs[theme][index].key,
      );
    } catch {}
    dialog.current?.close();
  }
  const [data, setData] = useState<Data>();
  const [slot, setSlot] = useState(0);
  const [panel, setPanel] = useState<Panel>("Карта мира");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const user = data?.users.find((u) => u.slot === slot);
  const country = countries.find((c) => c.id === user?.country);
  const topic = data?.topics.find((t) => t.id === user?.topic);
  const [preview, setPreview] = useState<Country>();
  const viewed = preview ?? country;
  const ideas =
    data?.ideas.filter(
      (i) => i.country === viewed?.id && i.topic === topic?.id,
    ) ?? [];
  function viewCountry(c: Country) {
    setPreview(c.id === country?.id ? undefined : c);
    dialog.current?.close();
  }
  const nameOf = (code: string) => countries.find((c) => c.id === code)?.name;

  async function request(action: string, fields: Record<string, unknown> = {}) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let key = localStorage.getItem("concept.demo");
      if (!key) {
        key = Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
          x.toString(16).padStart(2, "0"),
        ).join("");
        localStorage.setItem("concept.demo", key);
      }
      const response = await fetch("/api.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Concept": key },
        body: JSON.stringify({ action, user: user?.id, ...fields }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        setError(
          response.status === 400
            ? "Проверьте страну и тему. Обновите данные перед повторной попыткой."
            : "Сервер временно недоступен.",
        );
        return false;
      }
      const next: Data = await response.json();
      setData(next);
      return true;
    } catch {
      setError(
        "Не удалось загрузить данные. Проверьте связь с сервером и доступ к памяти браузера.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    try {
      setSlot(Number(localStorage.getItem("concept.slot")) || 0);
    } catch {}
    void request("load");
  }, []);

  function open(title: Panel) {
    setPanel(title);
    setNotice("");
    setError("");
    dialog.current?.showModal();
    if (title !== "Дизайн страницы" && (title === "Карта идей" || !data))
      void request("load");
  }
  function switchUser(u: User) {
    localStorage.setItem("concept.slot", String(u.slot));
    setSlot(u.slot);
    setPreview(undefined);
    setDraft("");
    dialog.current?.close();
  }
  async function choose(action: string, fields: Record<string, unknown>) {
    if (await request(action, fields)) dialog.current?.close();
  }

  return (
    <div
      className="site"
      data-theme={theme}
      data-look={current.key}
      data-dark={current.dark}
      style={current.css}
    >
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Future Vision TIG</span>
          <div className="top-tools">
            <button
              className="design"
              aria-label="Дизайн страницы"
              aria-haspopup="dialog"
              onClick={() => open("Дизайн страницы")}
            >
              <Palette />
              <span>
                Дизайн страницы<small>{current.name}</small>
              </span>
            </button>
            <span className="bell" aria-hidden="true">
              <Bell />
            </span>
            <Avatar />
          </div>
        </div>
      </header>

      <main className="dashboard">
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel account" aria-labelledby="account-heading">
            <div className="account-heading">
              <Avatar />
              <div className="min-w-0">
                <h1 id="account-heading">
                  Мой аккаунт{" "}
                  <button
                    className="switch"
                    aria-label="Сменить аккаунт"
                    onClick={() => open("Аккаунты")}
                  >
                    <ChevronDown />
                  </button>
                </h1>
                <p className="account-country" aria-live="polite">
                  {user?.name}{" "}
                  {country && (
                    <>
                      <Flag country={country.id} />
                      <span>{country.name}</span>
                    </>
                  )}
                </p>
              </div>
              <button
                className="settings"
                aria-label="Личная информация"
                onClick={() => open("Личная информация")}
              >
                <Settings />
                <span>Настройки</span>
              </button>
            </div>
            {error && !dialog.current?.open && (
              <button className="underline" onClick={() => request("load")}>
                Ошибка загрузки · Повторить
              </button>
            )}
            <h2 className="activity-heading">Моя активность</h2>
            <ul className="activity-list" aria-label="Моя активность">
              {activities.map(({ label, Icon }) => (
                <li key={label}>
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel news" aria-labelledby="news-heading">
            <h2 className="section-heading" id="news-heading">
              <Newspaper />
              Свежие новости
            </h2>
            <ul>
              {news.map((item, index) => (
                <li className="news-item" key={item.title}>
                  <div className="news-photo">
                    <Scene theme={theme} index={(variant + index + 1) % 4} />
                  </div>
                  <div className="news-copy">
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                  <span className="news-date">{item.date}</span>
                  <ChevronRight className="chevron" aria-hidden="true" />
                </li>
              ))}
            </ul>
            <span className="all-news">
              Все новости <ChevronRight aria-hidden="true" />
            </span>
          </section>
        </div>

        <div className="grid min-w-0 content-start gap-5">
          <section className="panel maps" aria-label="Карты проекта">
            <Scene theme={theme} index={variant} />
            <div className="map-list">
              <button
                className="map-item"
                type="button"
                aria-haspopup="dialog"
                onClick={() => open("Карта мира")}
              >
                <MapIcon aria-hidden="true" />
                <span>Карта мира</span>
                <ChevronRight aria-hidden="true" />
              </button>
              <button className="map-item" onClick={() => open("Карта тем")}>
                <Layers aria-hidden="true" />
                <span>
                  Карта тем
                  {topic && (
                    <small className="block text-base">{topic.name}</small>
                  )}
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
              <button className="map-item" onClick={() => open("Карта идей")}>
                <Lightbulb aria-hidden="true" />
                <span>
                  Карта идей
                  {preview && (
                    <small className="block text-base">
                      {preview.name} · Только просмотр
                    </small>
                  )}
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </section>

          <section className="panel stats" aria-labelledby="stats-heading">
            <h2 className="section-heading" id="stats-heading">
              <BarChart3 />
              Где я сейчас
            </h2>
            <div className="stats-content">
              <dl>
                {stats.map(({ label, value, Icon }) => (
                  <div className="stat-row" key={label}>
                    <dt>
                      <Icon aria-hidden="true" />
                      {label}
                    </dt>
                    <dd>{value}</dd>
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

          <section
            className="panel contacts"
            aria-labelledby="contacts-heading"
          >
            <h2 className="section-heading" id="contacts-heading">
              <Share2 />
              Контакты
            </h2>
            <ul>
              <li>
                <i className="social telegram">
                  <Send />
                </i>
                Telegram
              </li>
              <li>
                <i className="social instagram">
                  <span>◎</span>
                </i>
                Instagram
              </li>
              <li>
                <i className="social facebook">f</i>Facebook
              </li>
              <li>
                <i className="social youtube">▶</i>YouTube
              </li>
            </ul>
          </section>
        </div>
      </main>

      <dialog
        ref={dialog}
        className={
          panel === "Дизайн страницы"
            ? "country-dialog studio"
            : "country-dialog panel"
        }
        aria-labelledby="panel-title"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClick={(e) => {
          if (!busy && e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="country-dialog-content">
          <div className="dialog-header">
            <h2 id="panel-title">{panel}</h2>
            <button
              disabled={busy}
              type="button"
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {panel === "Дизайн страницы" && (
            <Gallery selected={current.key} apply={applyTheme} />
          )}
          {error && (
            <p role="alert">
              {error}{" "}
              <button className="underline" onClick={() => request("load")}>
                Обновить
              </button>
            </p>
          )}
          {busy && <span role="status">Подождите…</span>}
          {user && data && (
            <fieldset disabled={busy} className="min-w-0">
              {panel === "Аккаунты" && (
                <>
                  <p>Тестовые профили этого браузера</p>
                  <ul>
                    {data.users.map((u) => (
                      <li key={u.id}>
                        <button
                          aria-pressed={user.id === u.id}
                          onClick={() => switchUser(u)}
                        >
                          {u.country ? (
                            <Flag country={u.country} />
                          ) : (
                            <UserRound />
                          )}
                          {u.name}
                          <small>
                            {u.country ? nameOf(u.country) : "Без страны"}
                          </small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {panel === "Личная информация" && (
                <form
                  key={user.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = new FormData(e.currentTarget);
                    void choose("profile", {
                      ...Object.fromEntries(form),
                      age: Number(form.get("age")) || null,
                    });
                  }}
                >
                  <p>
                    {user.name} · ID {user.id.slice(0, 8)}-{user.slot}
                  </p>
                  <p>
                    Все поля необязательны. Для теста используйте вымышленные
                    данные.
                  </p>
                  <label>
                    Источник регистрации
                    <select name="provider" defaultValue={user.provider || ""}>
                      <option value="">Не указан</option>
                      {["Gmail", "X", "Instagram", "Telegram"].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Возраст
                    <input
                      type="number"
                      name="age"
                      min="1"
                      max="120"
                      defaultValue={user.age ?? ""}
                    />
                  </label>
                  {(Object.keys(details) as (keyof typeof details)[]).map(
                    (k) => (
                      <label key={k}>
                        {details[k]}
                        <input
                          name={k}
                          defaultValue={user[k] || ""}
                          maxLength={100}
                        />
                      </label>
                    ),
                  )}
                  <button className="publish">Сохранить</button>
                </form>
              )}
              {panel === "Карта мира" && (
                <>
                  {country ? (
                    <>
                      <p>Моя страна</p>
                      <ul>
                        <li>
                          <button
                            aria-pressed={!preview}
                            onClick={() => viewCountry(country)}
                          >
                            <Flag country={country.id} />
                            {country.name}
                            <MapPin />
                          </button>
                        </li>
                      </ul>
                      <h3 className="mt-7 mb-3 border-t border-[#ad9d82] pt-4 text-xl font-bold">
                        Только просмотр
                      </h3>
                    </>
                  ) : (
                    <p>
                      Выберите страну для профиля «Гость». После выбора изменить
                      её нельзя.
                    </p>
                  )}
                  <ul>
                    {countries
                      .filter((c) => c.id !== country?.id)
                      .map((c) => (
                        <li key={c.id}>
                          <button
                            aria-pressed={preview?.id === c.id}
                            onClick={() =>
                              country
                                ? viewCountry(c)
                                : choose("country", { country: c.id })
                            }
                          >
                            <Flag country={c.id} />
                            {c.name}
                            {preview?.id === c.id ? "✓" : <ChevronRight />}
                          </button>
                        </li>
                      ))}
                  </ul>
                  {country && (
                    <button
                      className="publish"
                      onClick={() => open("Аккаунты")}
                    >
                      Сменить аккаунт
                    </button>
                  )}
                </>
              )}
              {panel === "Карта тем" && (
                <>
                  <p>
                    {viewed && viewed.name + " · "}
                    {preview ? "Только просмотр" : "Выберите тему"}
                  </p>
                  <ul>
                    {data.topics.map((t) => (
                      <li key={t.id}>
                        <button
                          aria-pressed={user.topic === t.id}
                          onClick={() => choose("topic", { topic: t.id })}
                        >
                          <Layers />
                          {t.name}
                          {user.topic === t.id && "✓"}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {panel === "Карта идей" && (
                <>
                  <p>
                    {viewed?.name || "Страна не выбрана"} ·{" "}
                    {preview ? "Только просмотр" : user.name}
                  </p>
                  {!country ? (
                    <button
                      className="publish"
                      onClick={() => open("Карта мира")}
                    >
                      Выбрать страну
                    </button>
                  ) : !topic ? (
                    <button
                      className="publish"
                      onClick={() => open("Карта тем")}
                    >
                      Выбрать тему
                    </button>
                  ) : preview ? (
                    <button
                      className="underline"
                      onClick={() => setPreview(undefined)}
                    >
                      Вернуться в свою страну · {country.name}
                    </button>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (
                          topic &&
                          draft.trim() &&
                          (await request("idea", {
                            topic: topic.id,
                            country: country.id,
                            body: draft.trim(),
                          }))
                        ) {
                          setDraft("");
                          setNotice("Идея опубликована");
                        }
                      }}
                    >
                      <strong>{topic.name}</strong>
                      <label>
                        Ваша идея
                        <textarea
                          required
                          rows={3}
                          maxLength={1200}
                          placeholder="Что именно стоит сделать и кому это поможет?"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                      </label>
                      <button
                        className="publish"
                        disabled={!topic || !draft.trim()}
                      >
                        Опубликовать
                      </button>
                      <span role="status">{notice}</span>
                    </form>
                  )}
                  {viewed && topic && (
                    <>
                      <h3 className="mt-5 text-2xl font-bold">
                        {topic.name} · {ideas.length}
                      </h3>
                      <button
                        className="underline"
                        onClick={() => open("Карта тем")}
                      >
                        Сменить тему
                      </button>
                      {!ideas.length && (
                        <p>В этой стране по выбранной теме пока нет идей.</p>
                      )}
                    </>
                  )}
                  {ideas.map((i) => (
                    <article key={i.id}>
                      <strong>
                        <Flag country={i.country} />
                        {nameOf(i.country)} · {i.name}
                      </strong>
                      <small>
                        {data.topics.find((t) => t.id === i.topic)?.name}
                      </small>
                      <p>{i.body}</p>
                      <div
                        className="ballot"
                        role="group"
                        aria-label="Голосование за идею"
                        aria-live="polite"
                      >
                        {([1, -1] as const).map((choice) => {
                          const selected = user.votes?.[i.id] === choice;
                          const Icon = choice === 1 ? ThumbsUp : ThumbsDown;
                          return (
                            <button
                              key={choice}
                              type="button"
                              data-choice={choice}
                              aria-pressed={selected}
                              disabled={
                                selected ||
                                !!preview ||
                                user.country !== i.country ||
                                busy
                              }
                              onClick={() =>
                                request("vote", { idea: i.id, choice })
                              }
                            >
                              <Icon aria-hidden="true" />
                              {choice === 1 ? "За" : "Против"}
                              <b>
                                {(choice === 1 ? i.positive : i.negative) ?? 0}
                              </b>
                            </button>
                          );
                        })}
                      </div>
                      {preview ? (
                        <small>
                          Голосовать могут только участники из этой страны.
                        </small>
                      ) : (
                        user.votes?.[i.id] && (
                          <small role="status">
                            Ваш голос —{" "}
                            {user.votes[i.id] === 1 ? "за" : "против"}. Его
                            можно изменить.
                          </small>
                        )
                      )}
                    </article>
                  ))}
                </>
              )}
            </fieldset>
          )}
        </div>
      </dialog>
    </div>
  );
}
