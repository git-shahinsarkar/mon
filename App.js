import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  Platform,
  BackHandler,
  StatusBar,
  AppState,
  Linking,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import {
  Sunrise,
  HeartHandshake,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  BookOpen,
  ChartNoAxesColumn,
  Settings2,
  Sprout,
  Check,
  Phone,
  ShieldCheck,
} from "lucide-react-native";
import { tools, safety, months, weekdays } from "./content";
import { Face, Hills, tones } from "./Art";
import { bn, day, week, labels, summary, record } from "./core";
import * as vault from "./vault";

const ink = "#183d35",
  green = "#21634f",
  muted = "#516b64",
  mint = "#e1efe6",
  bg = "#f8f8f2",
  red = "#923b35";
const row = { flexDirection: "row", alignItems: "center", gap: 10 },
  between = { ...row, justifyContent: "space-between" };
function T({ children, size = 16, b, color = ink, style }) {
  return (
    <Text
      style={[
        {
          fontSize: size,
          lineHeight: Math.ceil(size * 1.53),
          fontWeight: b ? "700" : "400",
          color,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
function P({ children, on, style, label, disabled = false, selected }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => [
        {
          minHeight: 44,
          justifyContent: "center",
          opacity: disabled ? 0.45 : pressed ? 0.64 : 1,
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}
function Btn({ children, on, soft, danger, disabled, icon: Icon }) {
  const c = soft ? green : "white";
  return (
    <P
      on={on}
      disabled={disabled}
      style={[
        row,
        {
          justifyContent: "center",
          backgroundColor: danger ? red : soft ? mint : green,
          padding: 12,
          borderRadius: 16,
        },
      ]}
    >
      <T b color={c}>
        {children}
      </T>
      {Icon && <Icon size={19} color={c} />}
    </P>
  );
}
function Card({ children, style }) {
  return (
    <View
      style={[
        {
          backgroundColor: "white",
          borderRadius: 23,
          borderWidth: 1,
          borderColor: "#e6eae1",
          padding: 17,
          gap: 13,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
function Field({ value, on, hint }) {
  return (
    <TextInput
      value={value || ""}
      onChangeText={on}
      placeholder={hint}
      placeholderTextColor="#697f76"
      multiline
      maxLength={700}
      textAlignVertical="top"
      style={{
        fontSize: 17,
        lineHeight: 27,
        color: ink,
        padding: 14,
        minHeight: 100,
        borderColor: "#cadad1",
        borderWidth: 1,
        borderRadius: 15,
        backgroundColor: "#fcfdfb",
      }}
    />
  );
}
function Choices({ options, value, on }) {
  return (
    <View style={{ ...row, flexWrap: "wrap", gap: 7 }}>
      {options.map((x, i) => (
        <P
          key={x}
          selected={i === value}
          on={() => on(i)}
          style={{
            borderRadius: 14,
            backgroundColor: i === value ? green : "#eff3ec",
            paddingHorizontal: 12,
          }}
        >
          <T size={15} color={i === value ? "white" : ink}>
            {x}
          </T>
        </P>
      ))}
    </View>
  );
}
function Faces({ value, on }) {
  return (
    <View style={{ ...between, gap: 1 }}>
      {labels.map((x, i) => (
        <P
          key={x}
          label={x}
          selected={i + 1 === value}
          on={() => on(i + 1)}
          style={{
            flex: 1,
            gap: 6,
            alignItems: "center",
            paddingVertical: 7,
            borderRadius: 15,
            backgroundColor: value === i + 1 ? mint : "transparent",
          }}
        >
          <Face i={i} />
          <T size={12} b={value === i + 1} style={{ textAlign: "center" }}>
            {x}
          </T>
        </P>
      ))}
    </View>
  );
}
const tabs = [
  ["home", "আজ", Sunrise],
  ["work", "অনুশীলন", BookOpen],
  ["log", "ফিরে দেখা", ChartNoAxesColumn],
  ["settings", "সেটিংস", Settings2],
];
const fields = [
  ["energy", "শক্তি"],
  ["joy", "আনন্দ"],
  ["focus", "মনোযোগ"],
];
const levels = ["খুব কম", "কম", "মাঝারি", "ভালো", "খুব ভালো"];
const dateText = (d) => bn(d.getDate()) + " " + months[d.getMonth()];
export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}
function Main() {
  const [db, set] = useState(null),
    [page, nav] = useState("home"),
    [now, time] = useState(new Date()),
    [draft, edit] = useState({}),
    [a, answers] = useState([]),
    [i, step] = useState(0),
    [msg, notice] = useState(""),
    [err, error] = useState(""),
    [entry, view] = useState(null),
    [origin, from] = useState("home"),
    [help, show] = useState(false),
    [limit, more] = useState(10);
  const lock = useRef(false);
  function load() {
    error("");
    vault
      .read()
      .then(set)
      .catch(() => error("তথ্য খোলা যায়নি। আবার চেষ্টা করুন।"));
  }
  useEffect(() => {
    load();
    const id = setInterval(() => time(new Date()), 30000);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") time(new Date());
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  const today = day(now),
    current = db?.days[today],
    stats = db && summary(db, now),
    tool = tools[page],
    tab = tabs.some((t) => t[0] === page);
  function go(p, m = "") {
    nav(p);
    step(0);
    notice(m);
    error("");
    show(false);
  }
  function launch(p) {
    from(tab ? page : "home");
    answers(p === "plan" && db.plan ? [...db.plan.answers] : []);
    go(p);
  }
  function check(mood) {
    from("home");
    edit({ ...current, mood, date: today });
    go("check");
  }
  function back() {
    if (help) show(false);
    else if (tool && i) step(i - 1);
    else go(page === "erase" ? "settings" : tab ? "home" : origin);
  }
  useEffect(() => {
    const s = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page === "home" && !help) return false;
      back();
      return true;
    });
    return () => s.remove();
  });
  async function save(next, p = "home", m = "সংরক্ষণ হয়েছে") {
    if (lock.current) return;
    lock.current = true;
    try {
      if (next) await vault.write(next);
      else next = await vault.clear();
      set(next);
      answers([]);
      edit({});
      view(null);
      go(p, m);
    } catch (e) {
      error(
        e.message === "full"
          ? "জায়গা কম। পুরোনো কিছু নোট মুছে চেষ্টা করুন।"
          : "সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
      );
    } finally {
      lock.current = false;
    }
  }
  const change = (idx, v) =>
    answers((old) => {
      const copy = old.slice();
      copy[idx] = v;
      return copy;
    });
  function item(k) {
    const t = tools[k],
      Icon = t.icon;
    return (
      <P
        key={k}
        on={() => launch(k)}
        style={{
          ...row,
          backgroundColor: "white",
          borderRadius: 19,
          padding: 13,
          borderWidth: 1,
          borderColor: "#e6eae1",
        }}
      >
        <View
          style={{ padding: 12, backgroundColor: t.color, borderRadius: 16 }}
        >
          <Icon size={24} color={ink} strokeWidth={1.7} />
        </View>
        <View style={{ flex: 1 }}>
          <T b size={17}>
            {t.name}
          </T>
          <T color={muted} size={13}>
            {t.time}
          </T>
        </View>
        <ChevronRight color={muted} size={20} />
      </P>
    );
  }
  function support() {
    return (
      <>
        <T size={26} b>
          এখন সহায়তা নিন
        </T>
        <Card style={{ backgroundColor: "#fff1eb" }}>
          <T color={red} b size={19}>
            এখন নিজেকে নিরাপদ রাখতে পারছেন না?
          </T>
          <T>
            দেরি না করে স্থানীয় জরুরি সেবায় যোগাযোগ করুন বা নিকটস্থ হাসপাতালের জরুরি
            বিভাগে যান। একা থাকবেন না। ক্ষতি করতে পারে এমন জিনিস থেকে দূরে যান এবং
            বিশ্বস্ত কাউকে পাশে ডাকুন।
          </T>
          <T b>
            বলতে পারেন, “আমি এখন নিরাপদ বোধ করছি না। তুমি কি আমার সঙ্গে থাকতে
            পারবে?”
          </T>
        </Card>
        <Card>
          <T b>বাংলাদেশে কথা বলার জন্য • Kaan Pete Roi</T>
          <Btn
            icon={Phone}
            on={() =>
              Linking.openURL(
                "tel:+8809612119911?oai_link_source=model_response_hotline",
              ).catch(() => error("নম্বরটি নিজে ডায়াল করুন।"))
            }
          >
            +880 9612-119911
          </Btn>
          <T>
            নিজের ক্ষতির চিন্তা এলে আজই বিশ্বস্ত কাউকে জানান ও চিকিৎসকের সাহায্য নিন।
            অ্যাপ আপনার লেখা পর্যবেক্ষণ করে না বা কারও কাছে সতর্কবার্তা পাঠায় না।
          </T>
        </Card>
        {db && (
          <Card>
            <T b size={19}>
              আমার নিরাপত্তা পরিকল্পনা
            </T>
            {safety.map((x, j) => (
              <View key={x} style={{ gap: 6 }}>
                <T b>{x}</T>
                <T>{db.safe[j] || "—"}</T>
              </View>
            ))}
            <Btn
              soft
              on={() => {
                from(tab ? page : "home");
                answers([...db.safe]);
                go("safe");
              }}
            >
              পরিকল্পনা লিখি বা বদলাই
            </Btn>
          </Card>
        )}
      </>
    );
  }
  function home() {
    return (
      <>
        <View>
          <T color={muted} size={14}>
            {weekdays[now.getDay()]}বার, {dateText(now)}
          </T>
          <T b size={26}>
            আজ কেমন লাগছে?
          </T>
        </View>
        <Card style={{ padding: 9, gap: 4 }}>
          <Faces value={current?.mood} on={check} />
          {current && (
            <T style={{ textAlign: "center" }} size={13} color={green}>
              আজকের নোট বদলাতে মুখে চাপুন
            </T>
          )}
        </Card>
        {db.plan ? (
          <Card style={{ backgroundColor: "#f8e9cf" }}>
            <T color={muted}>আমার পরিকল্পনা • {bn(db.plan.date)}</T>
            <T size={22} b>
              {db.plan.answers[0]}
            </T>
            <T>{db.plan.answers[1]}</T>
            {!!db.plan.answers[2] && <T>কঠিন লাগলে · {db.plan.answers[2]}</T>}
            <Btn
              on={() => {
                from("home");
                edit({});
                go("finish");
              }}
              icon={Check}
            >
              চেষ্টা করেছি
            </Btn>
            <Btn soft on={() => launch("plan")}>
              কাজ বদলাই
            </Btn>
          </Card>
        ) : (
          <View
            style={{
              overflow: "hidden",
              borderRadius: 24,
              backgroundColor: "#f6e8cb",
              minHeight: 201,
            }}
          >
            <View
              style={{ position: "absolute", width: "100%", height: "100%" }}
            >
              <Hills />
            </View>
            <View
              style={{
                alignItems: "flex-start",
                padding: 19,
                gap: 6,
                paddingBottom: 44,
              }}
            >
              <T size={14} b color="#735336">
                আজকের ছোট কাজ
              </T>
              <T size={22} b style={{ width: "68%" }}>
                {current?.energy <= 2
                  ? "এক মিনিট দিয়ে\nশুরু করি"
                  : "নিজের জন্য একটু\nসময় রাখি"}
              </T>
              <Btn on={() => launch("plan")} icon={ArrowRight}>
                কাজ বেছে নিই
              </Btn>
            </View>
          </View>
        )}
        <View style={between}>
          <T b size={20}>
            অনুশীলন
          </T>
          <P on={() => go("work")} style={row}>
            <T color={green} b size={14}>
              সব দেখুন
            </T>
            <ArrowRight size={16} color={green} />
          </P>
        </View>
        {item("ground")}
        {item("thought")}
        <T color={muted} size={13}>
          নিজে অনুশীলনের সহায়ক। চিকিৎসা বা থেরাপির বিকল্প নয়।
        </T>
      </>
    );
  }
  function exercise() {
    const [title, hint] = tool.q[i],
      last = i === tool.q.length - 1,
      ground = page === "ground",
      plan = page === "plan";
    return (
      <>
        <T size={24} b>
          {tool.name}
        </T>
        <T color={muted}>{tool.intro}</T>
        <View style={row}>
          {tool.q.map((q, j) => (
            <View
              key={j}
              style={{
                height: 5,
                flex: 1,
                borderRadius: 3,
                backgroundColor: j <= i ? green : "#dce4db",
              }}
            />
          ))}
        </View>
        <Card key={i}>
          <T color={muted}>
            ধাপ {bn(i + 1)} / {bn(tool.q.length)}
          </T>
          <T b size={22}>
            {title}
          </T>
          {plan && i === 0 && (
            <Choices
              options={[
                "এক মিনিট জানালায় দাঁড়াব",
                "এক গ্লাস পানি খাব",
                "বন্ধুকে বার্তা দেব",
                "দুই মিনিট হাঁটব",
                "একটি গান শুনব",
                "এক পৃষ্ঠা পড়ব",
              ]}
              on={(j) =>
                change(
                  0,
                  [
                    "এক মিনিট জানালায় দাঁড়াব",
                    "এক গ্লাস পানি খাব",
                    "বন্ধুকে বার্তা দেব",
                    "দুই মিনিট হাঁটব",
                    "একটি গান শুনব",
                    "এক পৃষ্ঠা পড়ব",
                  ][j],
                )
              }
            />
          )}
          {ground ? (
            <T size={19}>{hint}</T>
          ) : (
            <Field value={a[i]} on={(v) => change(i, v)} hint={hint} />
          )}
          <Btn
            icon={last ? Check : ArrowRight}
            disabled={
              (plan && i < 2 && !a[i]?.trim()) ||
              (last && !ground && !a.some((x) => x?.trim()))
            }
            on={() =>
              !last
                ? step(i + 1)
                : plan
                  ? save({ ...db, plan: { answers: a, date: today } })
                  : save(
                      record(db, page, a, today),
                      "log",
                      "অনুশীলন শেষ। একটু সময় নিন।",
                    )
            }
          >
            {last
              ? "শেষ করে রাখি"
              : ground
                ? "এগিয়ে যাই"
                : a[i]?.trim() || plan
                  ? "পরের ধাপ"
                  : "এড়িয়ে যাই"}
          </Btn>
          {plan && db.plan && (
            <Btn
              soft
              on={() =>
                save({ ...db, plan: null }, "home", "পরিকল্পনা সরানো হয়েছে")
              }
            >
              পরিকল্পনা সরাই
            </Btn>
          )}
        </Card>
        <Btn soft on={() => go(origin)}>
          এখন থামি
        </Btn>
      </>
    );
  }
  function log() {
    const history = [
      ...db.entries,
      ...Object.entries(db.days).map(([date, x]) => ({
        date,
        type: "check",
        ...x,
      })),
    ].sort((x, y) => y.date.localeCompare(x.date));
    return (
      <>
        <T size={25} b>
          ফিরে দেখা
        </T>
        <Card>
          <T b size={19}>
            গত ৭ দিনের মন
          </T>
          <View style={{ ...between, gap: 2, alignItems: "flex-end" }}>
            {week(now).map((d) => {
              const m = db.days[day(d)]?.mood;
              return (
                <View
                  key={day(d)}
                  style={{ alignItems: "center", gap: 6, flex: 1 }}
                >
                  <T size={13}>{m ? bn(m) : "—"}</T>
                  <View
                    style={{
                      height: m ? m * 19 : 3,
                      width: 20,
                      borderRadius: 9,
                      backgroundColor: m ? tones[m - 1] : "#ddd",
                    }}
                  />
                  <T size={13}>{bn(d.getDate())}</T>
                </View>
              );
            })}
          </View>
          <T color={muted} size={13}>
            ১ খুব খারাপ · ৫ বেশ ভালো · — লেখা হয়নি
          </T>
          <T>
            নোট {bn(stats.checks.length)} দিন • ছোট কাজ{" "}
            {bn(stats.activities.length)} বার
          </T>
          <T b>যেদিন লিখেছেন তার গড় (৫-এর মধ্যে)</T>
          <T>
            মন {stats.mean("mood")} · আনন্দ {stats.mean("joy")}
            {"\n"}শক্তি {stats.mean("energy")} · মনোযোগ {stats.mean("focus")}
          </T>
          <T color={muted} size={14}>
            এটি আপনার অভিজ্ঞতার সারাংশ। চিকিৎসকের সঙ্গে কথা বলার সময় দেখাতে পারেন।
          </T>
        </Card>
        {item("review")}
        <T b size={19}>
          সব নোট
        </T>
        {!history.length && <T>প্রথম নোট বা অনুশীলন এখানে দেখতে পাবেন।</T>}
        {history.slice(0, limit).map((x, j) => (
          <P
            key={j}
            on={() => {
              from("log");
              view(x);
              go("detail");
            }}
            style={{
              ...between,
              padding: 14,
              borderRadius: 16,
              backgroundColor: "white",
            }}
          >
            <View style={{ flex: 1 }}>
              <T b>
                {x.type === "check"
                  ? "মনের খবর · " + labels[x.mood - 1]
                  : tools[x.type].name}
              </T>
              <T size={13}>{bn(x.date)}</T>
            </View>
            <ChevronRight color={green} />
          </P>
        ))}
        {history.length > limit && (
          <Btn soft on={() => more(limit + 10)}>
            আরও দেখুন
          </Btn>
        )}
      </>
    );
  }
  function detail() {
    const x = entry,
      c = x.type === "check",
      t = tools[x.type];
    const pairs = c
      ? [
          ["মন", labels[x.mood - 1]],
          ...fields.map(([k, l]) => [l, levels[x[k] - 1]]),
          ["ঘুম (ঘণ্টা)", bn(x.sleep || "—")],
          ["নোট", x.note],
        ]
      : x.type === "ground"
        ? [["বর্তমানে মন ফেরাই", "অনুশীলন করেছেন"]]
        : [
            ...t.q.map(([q], j) => [q, x.answers[j]]),
            ...(x.type === "plan"
              ? [
                  ["আনন্দ", x.answers[3]],
                  ["কিছু করতে পেরেছি", x.answers[4]],
                  ["অভিজ্ঞতা", x.answers[5]],
                ]
              : []),
          ];
    return (
      <>
        <T b size={22}>
          {c ? "মনের খবর" : t.name}
        </T>
        <T>{bn(x.date)}</T>
        <Card>
          {pairs.map(([q, v]) => (
            <View key={q}>
              <T b>{q}</T>
              <T>{v || "—"}</T>
            </View>
          ))}
        </Card>
        {i === 0 ? (
          <Btn soft on={() => step(1)}>
            নোট মুছি
          </Btn>
        ) : (
          <Btn
            danger
            on={() => {
              const days = { ...db.days };
              if (c) delete days[x.date];
              save(
                { ...db, days, entries: db.entries.filter((y) => x !== y) },
                "log",
                "নোট মুছে ফেলা হয়েছে",
              );
            }}
          >
            স্থায়ীভাবে মুছে ফেলি
          </Btn>
        )}
      </>
    );
  }
  function screen() {
    if (help) return support();
    if (!db)
      return (
        <>
          <T>{err ? "তথ্য পাওয়া যায়নি" : "খুলছি…"}</T>
          {!!err && <Btn on={load}>আবার চেষ্টা করি</Btn>}
        </>
      );
    if (tool) return exercise();
    switch (page) {
      case "home":
        return home();
      case "work":
        return (
          <>
            <T b size={26}>
              অনুশীলন
            </T>
            <T>একবারে একটি বেছে নিন। অসম্পূর্ণ রেখে থামলেও সমস্যা নেই।</T>
            {Object.keys(tools).map(item)}
          </>
        );
      case "check": {
        const hrs = (draft.sleep || "")
          .trim()
          .replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
        const bad =
          !!hrs && (!/^\d{1,2}(\.\d{1,2})?$/.test(hrs) || Number(hrs) > 24);
        return (
          <>
            <T size={24} b>
              আজকের মনের খবর
            </T>
            <Card>
              <Faces
                value={draft.mood}
                on={(mood) => edit({ ...draft, mood })}
              />
              {draft.mood === 1 && (
                <Btn soft on={() => show(true)}>
                  কষ্ট বেশি হলে সহায়তা নিন
                </Btn>
              )}
              <T color={muted}>
                বাকি প্রশ্নগুলো ঐচ্ছিক। আজ আবার লিখলে আগের নোট বদলে যাবে।
              </T>
              {fields.map(([k, l]) => (
                <View key={k} style={{ gap: 7 }}>
                  <T b>{l}</T>
                  <Choices
                    value={draft[k] - 1}
                    options={levels}
                    on={(v) =>
                      edit({
                        ...draft,
                        [k]: draft[k] === v + 1 ? undefined : v + 1,
                      })
                    }
                  />
                </View>
              ))}
              <T b>গত রাতে কত ঘণ্টা ঘুম হয়েছে?</T>
              <TextInput
                style={{
                  padding: 12,
                  fontSize: 17,
                  borderWidth: 1,
                  borderColor: "#ccdad4",
                  borderRadius: 12,
                  color: ink,
                }}
                keyboardType="decimal-pad"
                placeholder="যেমন ৭.৫"
                maxLength={5}
                value={draft.sleep || ""}
                onChangeText={(sleep) => edit({ ...draft, sleep })}
              />
              {bad && <T color={red}>০ থেকে ২৪-এর মধ্যে লিখুন।</T>}
              <Field
                value={draft.note}
                hint="আজ কী মনে রাখতে চাই?"
                on={(note) => edit({ ...draft, note })}
              />
            </Card>
            <Btn
              disabled={bad}
              on={() =>
                save(
                  {
                    ...db,
                    days: {
                      ...db.days,
                      [draft.date]: { ...draft, sleep: hrs },
                    },
                  },
                  "home",
                  "মনের খবর রাখা হয়েছে",
                )
              }
            >
              সংরক্ষণ করি
            </Btn>
          </>
        );
      }
      case "finish":
        return (
          <>
            <T size={23} b>
              {db.plan.answers[0]}
            </T>
            <T>কাজটা যতটুকুই হোক, কেমন লাগল? কিছুই ভালো না লাগলেও লিখতে পারেন।</T>
            <Card>
              {[
                "আনন্দ কতটা পেয়েছেন?",
                "কিছু করতে পেরেছেন বলে কতটা মনে হচ্ছে?",
              ].map((l, j) => (
                <View key={l} style={{ gap: 8 }}>
                  <T b>{l}</T>
                  <Choices
                    options={["একটুও না", "অল্প", "মাঝারি", "অনেক"]}
                    value={draft[j]}
                    on={(v) => edit({ ...draft, [j]: v })}
                  />
                </View>
              ))}
              <Field
                value={draft.note}
                hint="কী সহজ বা কঠিন লাগল? (ঐচ্ছিক)"
                on={(note) => edit({ ...draft, note })}
              />
              <Btn
                on={() =>
                  save(
                    record(
                      db,
                      "plan",
                      [
                        ...Array.from(
                          { length: 3 },
                          (_, j) => db.plan.answers[j],
                        ),
                        ...[0, 1].map(
                          (j) => ["একটুও না", "অল্প", "মাঝারি", "অনেক"][draft[j]],
                        ),
                        draft.note,
                      ],
                      today,
                    ),
                    "log",
                    "চেষ্টা করার জন্য নিজেকে একটু সময় দিন।",
                  )
                }
              >
                অভিজ্ঞতা রাখি
              </Btn>
            </Card>
          </>
        );
      case "log":
        return log();
      case "detail":
        return detail();
      case "safe":
        return (
          <>
            <T size={23} b>
              নিরাপত্তা পরিকল্পনা
            </T>
            <T>শান্ত সময়ে বিশ্বস্ত মানুষ বা চিকিৎসকের সঙ্গে লিখে রাখুন।</T>
            {safety.map((x, j) => (
              <Card key={x}>
                <T b>{x}</T>
                <Field
                  value={a[j]}
                  on={(v) => change(j, v)}
                  hint="এখানে লিখুন"
                />
              </Card>
            ))}
            <Btn on={() => save({ ...db, safe: a }, "settings")}>
              পরিকল্পনা রাখি
            </Btn>
          </>
        );
      case "settings":
        return (
          <>
            <T size={25} b>
              সেটিংস
            </T>
            <Card>
              <ShieldCheck size={29} color={green} />
              <T b>আপনার তথ্য</T>
              <T>
                {Platform.OS === "web"
                  ? "ওয়েব ডেমো রিফ্রেশ করলে সব নোট চলে যাবে।"
                  : "নোট এই ডিভাইসে এনক্রিপ্ট করে রাখা হয়। স্বয়ংক্রিয় ক্লাউড সিঙ্ক নেই। অ্যাপ খুললে নোট দেখা যায়, তাই ফোনের লক ব্যবহার করুন। মুছে ফেললে ফিরে নাও পেতে পারেন।"}
              </T>
              <Btn soft on={() => go("erase")}>
                সব তথ্য মুছি
              </Btn>
            </Card>
            <Card>
              <T b>মনবেলা • ১.০</T>
              <T>
                প্রাপ্তবয়স্কদের নিজে অনুশীলনের জন্য। এটি রোগ নির্ণয় করে না। দীর্ঘদিন
                কষ্ট থাকলে, অবস্থা খারাপ হলে বা দৈনন্দিন কাজ ব্যাহত হলে মনোরোগ
                বিশেষজ্ঞ বা ক্লিনিক্যাল সাইকোলজিস্টের সঙ্গে যোগাযোগ করুন। নিজে ওষুধের
                ডোজ বদলাবেন না।
              </T>
              <Btn soft on={() => show(true)}>
                সহায়তা ও নিরাপত্তা পরিকল্পনা
              </Btn>
            </Card>
          </>
        );
      case "erase":
        return (
          <Card>
            <T b size={21}>
              সব তথ্য মুছে ফেলবেন?
            </T>
            <T>নিরাপত্তা পরিকল্পনাসহ সব নোট স্থায়ীভাবে মুছে যাবে।</T>
            <Btn soft on={back}>
              ফিরে যাই
            </Btn>
            <Btn danger on={() => save(null, "home", "সব তথ্য মুছে ফেলা হয়েছে")}>
              হ্যাঁ, সব মুছে ফেলি
            </Btn>
          </Card>
        );
    }
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar barStyle="dark-content" backgroundColor={bg} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, width: "100%", maxWidth: 530, alignSelf: "center" }}
      >
        <View style={{ ...between, paddingHorizontal: 19, paddingVertical: 7 }}>
          {!tab || help ? (
            <P style={row} on={back}>
              <ArrowLeft color={green} />
              <T b>ফিরে যাই</T>
            </P>
          ) : (
            <View style={{ ...row, gap: 6 }}>
              <Sprout size={29} color={green} />
              <T size={23} b color={green}>
                মনবেলা
              </T>
            </View>
          )}
          {!help && (
            <P
              on={() => show(true)}
              style={{
                ...row,
                gap: 6,
                borderRadius: 25,
                backgroundColor: mint,
                paddingHorizontal: 14,
              }}
            >
              <HeartHandshake color={green} size={19} />
              <T color={green} size={14} b>
                সহায়তা
              </T>
            </P>
          )}
        </View>
        {Platform.OS === "web" && (
          <T size={12} style={{ textAlign: "center" }} color={muted}>
            ডেমো · রিফ্রেশ করলে নোট মুছে যাবে
          </T>
        )}
        {!!err && (
          <T color={red} style={{ padding: 10 }}>
            {err}
          </T>
        )}
        <ScrollView
          key={help ? "help" : page + i}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            padding: 18,
            paddingTop: 12,
            gap: 13,
            paddingBottom: 36,
          }}
        >
          {!!msg && !help && (
            <T b color={green}>
              {msg}
            </T>
          )}
          {screen()}
        </ScrollView>
        {tab && !help && db && (
          <View
            style={{
              ...between,
              gap: 0,
              backgroundColor: "white",
              borderTopWidth: 1,
              borderColor: "#e2e7df",
              paddingVertical: 7,
            }}
          >
            {tabs.map(([p, l, Icon]) => (
              <P
                key={p}
                selected={p === page}
                on={() => go(p)}
                style={{ flex: 1, alignItems: "center", gap: 3 }}
              >
                <View
                  style={{
                    paddingVertical: 4,
                    paddingHorizontal: 16,
                    borderRadius: 20,
                    backgroundColor: p === page ? mint : "transparent",
                  }}
                >
                  <Icon size={22} color={p === page ? green : muted} />
                </View>
                <T b={p === page} color={p === page ? green : muted} size={13}>
                  {l}
                </T>
              </P>
            ))}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
