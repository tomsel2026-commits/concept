"use client";

import GoogleRegister from "./GoogleRegister";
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
  { id: "us", name: "United States" },
  { id: "de", name: "Germany" },
  { id: "jp", name: "Japan" },
  { id: "gp", name: "Guadeloupe" },
] as const;

type Country = (typeof countries)[number];
type Panel =
  | "Page Design"
  | "World Map"
  | "Topic Map"
  | "Idea Map"
  | "Register"
  | "Accounts"
  | "Personal Information";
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
  gender: "Gender",
  education: "Education",
  race: "Race",
  occupation: "Occupation",
} as const;

const activities = [
  { label: "Posts", Icon: Pencil },
  { label: "Comments", Icon: MessageCircle },
  { label: "Bookmarks", Icon: Bookmark },
  { label: "Ratings", Icon: Heart },
  { label: "History", Icon: History },
];

const news = [
  {
    title: "Platform Update",
    summary: "New features and improvements.",
    date: "Dec 12",
  },
  {
    title: "Community Growth",
    summary: "Highlights from the past month.",
    date: "Dec 10",
  },
  {
    title: "Coming Soon",
    summary: "What we’re working on next.",
    date: "Dec 5",
  },
];

const stats = [
  { label: "Followers", value: "1,248", Icon: Users },
  { label: "Posts", value: "37", Icon: SquareMenu },
  { label: "Comments", value: "256", Icon: MessageCircle },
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
  const [panel, setPanel] = useState<Panel>("World Map");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const member = data?.users.find((u) => u.slot === 8);
  const user = member ?? data?.users.find((u) => u.slot === slot);
  const guest = !user?.slot;
  const [guestTopic, setGuestTopic] = useState<number>();
  const country = countries.find((c) => !guest && c.id === user?.country);
  const topic = data?.topics.find((t) => t.id === (guest ? guestTopic : user?.topic));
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
            ? "Check your country and topic, then try again."
            : "Server temporarily unavailable.",
        );
        return false;
      }
      const next: Data = await response.json();
      if (!next.users.some(u => u.slot === slot)) setSlot(0);
      setData(next);
      return true;
    } catch {
      setError(
        "Could not load data. Check your connection and browser storage.",
      );
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    void request("load");
  }, []);

  function open(title: Panel) {
    setPanel(title);
    setNotice("");
    setError("");
    dialog.current?.showModal();
    if (title !== "Page Design" && (title === "Idea Map" || !data))
      void request("load");
  }
  function switchUser(u: User) {
    setGuestTopic(undefined);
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
              aria-label="Page Design"
              aria-haspopup="dialog"
              onClick={() => open("Page Design")}
            >
              <Palette />
              <span>
                Page Design<small>{current.name}</small>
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
                  {user?.name ?? "Guest"}{" "}
                  <button
                    className="switch"
                    aria-label="Switch account"
                    onClick={() => open("Accounts")}
                  >
                    <ChevronDown />
                  </button>
                </h1>
                <p className="account-country" aria-live="polite">
                  
                  {country && (
                    <>
                      <Flag country={country.id} />
                      <span>{country.name}</span>
                    </>
                  )}
                </p>
              </div>
              {guest ? (
                <button className="settings register" aria-haspopup="dialog" onClick={() => open("Register")}>Register</button>
              ) : <button
                className="settings"
                aria-label="Personal Information"
                onClick={() => open("Personal Information")}
              >
                <Settings />
                <span>Settings</span>
              </button>}
            </div>
            {error && !dialog.current?.open && (
              <button className="underline" onClick={() => request("load")}>
                Failed to load · Retry
              </button>
            )}
            <h2 className="activity-heading">My Activity</h2>
            <ul className="activity-list" aria-label="My Activity">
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
              Latest News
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
              All news <ChevronRight aria-hidden="true" />
            </span>
          </section>
        </div>

        <div className="grid min-w-0 content-start gap-5">
          <section className="panel maps" aria-label="Explore">
            <Scene theme={theme} index={variant} />
            <div className="map-list">
              <button
                className="map-item"
                type="button"
                aria-haspopup="dialog"
                onClick={() => open("World Map")}
              >
                <MapIcon aria-hidden="true" />
                <span>World Map</span>
                <ChevronRight aria-hidden="true" />
              </button>
              <button className="map-item" onClick={() => open("Topic Map")}>
                <Layers aria-hidden="true" />
                <span>
                  Topic Map
                  {topic && (
                    <small className="block text-base">{topic.name}</small>
                  )}
                </span>
                <ChevronRight aria-hidden="true" />
              </button>
              <button className="map-item" onClick={() => open("Idea Map")}>
                <Lightbulb aria-hidden="true" />
                <span>
                  Idea Map
                  {preview && (
                    <small className="block text-base">
                      {preview.name} · View only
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
              My Stats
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
              Contacts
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
          panel === "Page Design"
            ? "country-dialog studio"
            : "country-dialog panel"
        }
        aria-labelledby="panel-title"
        onClose={() => {if (panel === "Register") setPanel("World Map")}}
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
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {panel === "Page Design" && (
            <Gallery selected={current.key} apply={applyTheme} />
          )}
          {panel === "Register" && <GoogleRegister />}
          {error && (
            <p role="alert">
              {error}{" "}
              <button className="underline" onClick={() => request("load")}>
                Refresh
              </button>
            </p>
          )}
          {busy && <span role="status">Please wait…</span>}
          {user && data && (
            <fieldset disabled={busy} className="min-w-0">
              {panel === "Accounts" && member && (
                <button className="publish" onClick={async () => {
                  try {
                    const res = await fetch("/auth/logout", {method:"POST",headers:{"X-TIG":"1"}});
                    if (!res.ok) throw Error();
                    location.reload();
                  } catch {setError("Sign out failed. Please try again.")}
                }}>Sign out</button>
              )}
              {panel === "Accounts" && !member && (
                <>
                  <p>Demo profiles on this browser</p>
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
                            {u.country ? nameOf(u.country) : "No country"}
                          </small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {panel === "Personal Information" && (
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
                    All fields are optional.
                  </p>
                  <label>
                    Registration method
                    {member ? <strong>Google Account</strong> : <select name="provider" defaultValue={user.provider || ""}>
                      <option value="">Not specified</option>
                      {["Gmail", "X", "Instagram", "Telegram"].map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>}
                  </label>
                  <label>
                    Age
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
                  <button className="publish">Save</button>
                </form>
              )}
              {panel === "World Map" && (
                <>
                  {country ? (
                    <>
                      <p>My country</p>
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
                        View only
                      </h3>
                    </>
                  ) : (
                    <p>
                      {guest ? "Browse ideas by country. Guests can only view ideas." : "Choose your home country. You cannot change it later."}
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
                              country || guest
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
                      onClick={() => open("Accounts")}
                    >
                      Switch account
                    </button>
                  )}
                </>
              )}
              {panel === "Topic Map" && (
                <>
                  <p>
                    {viewed && viewed.name + " · "}
                    {preview ? "View only" : "Choose a topic"}
                  </p>
                  <ul>
                    {data.topics.map((t) => (
                      <li key={t.id}>
                        <button
                          aria-pressed={topic?.id === t.id}
                          onClick={() => {if (guest) {setGuestTopic(t.id);dialog.current?.close()} else void choose("topic", { topic: t.id })}}
                        >
                          <Layers />
                          {t.name}
                          {topic?.id === t.id && "✓"}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {panel === "Idea Map" && (
                <>
                  <p>
                    {viewed?.name || "No country selected"} ·{" "}
                    {preview ? "View only" : user.name}
                  </p>
                  {!viewed ? (
                    <button
                      className="publish"
                      onClick={() => open("World Map")}
                    >
                      Choose a country
                    </button>
                  ) : !topic ? (
                    <button
                      className="publish"
                      onClick={() => open("Topic Map")}
                    >
                      Choose a topic
                    </button>
                  ) : guest || !country ? (
                    <button className="publish" onClick={() => open(guest ? "Register" : "World Map")}>{guest ? "Register to participate" : "Choose a country"}</button>
                  ) : preview ? (
                    <button
                      className="underline"
                      onClick={() => setPreview(undefined)}
                    >
                      Back to · {country.name}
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
                          setNotice("Idea published");
                        }
                      }}
                    >
                      <strong>{topic.name}</strong>
                      <label>
                        Your idea
                        <textarea
                          required
                          rows={3}
                          maxLength={1200}
                          placeholder="What should change and who would benefit?"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                      </label>
                      <button
                        className="publish"
                        disabled={!topic || !draft.trim()}
                      >
                        Publish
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
                        onClick={() => open("Topic Map")}
                      >
                        Change topic
                      </button>
                      {!ideas.length && (
                        <p>No ideas for this topic in this country yet.</p>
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
                        aria-label="Vote on this idea"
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
                                guest || selected ||
                                !!preview ||
                                user.country !== i.country ||
                                busy
                              }
                              onClick={() =>
                                request("vote", { idea: i.id, choice })
                              }
                            >
                              <Icon aria-hidden="true" />
                              {choice === 1 ? "For" : "Against"}
                              <b>
                                {(choice === 1 ? i.positive : i.negative) ?? 0}
                              </b>
                            </button>
                          );
                        })}
                      </div>
                      {preview ? (
                        <small>
                          Only members from this country can vote.
                        </small>
                      ) : (
                        user.votes?.[i.id] && (
                          <small role="status">
                            Your vote —{" "}
                            {user.votes[i.id] === 1 ? "for" : "against"}. You can change your vote.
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
