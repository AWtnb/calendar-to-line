/**
 * Flex Messageの組み立て
 * 1つのバブルの中に、カレンダーごとのセクションを縦に並べる
 */

const FALLBACK_COLOR = "#06C755";

/**
 * 時刻表示用の文字列を返す
 */
const formatTimeRange = (ev, tz) => {
  if (ev.isAllDay) return "終日";
  const start = Utilities.formatDate(ev.start, tz, "HH:mm");
  const end = Utilities.formatDate(ev.end, tz, "HH:mm");
  return `${start}-${end}`;
};

/**
 * 予定1件分の行を作る（左に時刻、右にタイトルと場所）
 */
const buildEventRow = (ev, tz) => {
  const detail = [
    { type: "text", text: ev.title, weight: "bold", size: "sm", wrap: true },
  ];
  if (ev.location) {
    detail.push({
      type: "text",
      text: ev.location,
      size: "xs",
      color: "#888888",
      wrap: true,
    });
  }

  return {
    type: "box",
    layout: "horizontal",
    spacing: "md",
    contents: [
      {
        type: "text",
        text: formatTimeRange(ev, tz),
        size: "sm",
        color: "#888888",
        wrap: false,
        flex: 3,
      },
      {
        type: "box",
        layout: "vertical",
        spacing: "xs",
        flex: 7,
        contents: detail,
      },
    ],
  };
};

/**
 * カレンダー1つ分のセクションを作る
 * 見出しはカレンダー色の縦線とカレンダー名、その下に予定行を並べる
 */
const buildGroupSection = (group, tz) => ({
  type: "box",
  layout: "vertical",
  spacing: "md",
  contents: [
    {
      type: "box",
      layout: "horizontal",
      spacing: "sm",
      contents: [
        {
          type: "box",
          layout: "vertical",
          width: "4px",
          backgroundColor: group.color || FALLBACK_COLOR,
          contents: [],
        },
        {
          type: "text",
          text: group.calendarName,
          size: "md",
          weight: "bold",
          wrap: true,
          flex: 1,
        },
      ],
    },
    ...group.events.map((ev) => buildEventRow(ev, tz)),
  ],
});

/**
 * バブル本体の中身を作る
 * カレンダー間には区切り線を入れる
 */
const buildBodyContents = (groups, tz) => {
  const contents = [];

  for (const group of groups) {
    if (0 < contents.length) {
      contents.push({ type: "separator", margin: "lg" });
    }
    contents.push(buildGroupSection(group, tz));
  }

  return contents;
};

/**
 * 送信用のFlex Messageオブジェクトを作る
 */
const buildFlexMessage = (groups, today) => {
  const tz = Session.getScriptTimeZone();
  const dateStr = Utilities.formatDate(today, tz, "M/d (E)");
  const eventCount = groups.reduce((sum, g) => sum + g.events.length, 0);

  return {
    type: "flex",
    altText: dateStr + " の予定（" + eventCount + "件）",
    contents: {
      type: "bubble",
      size: "mega",
      header: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#0a95c2",
        paddingAll: "lg",
        contents: [
          {
            type: "text",
            text: dateStr,
            size: "lg",
            weight: "bold",
            color: "#ffffff",
          },
        ],
      },
      body: {
        type: "box",
        layout: "vertical",
        spacing: "lg",
        contents: buildBodyContents(groups, tz),
      },
    },
  };
};
