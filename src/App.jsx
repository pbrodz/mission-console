import { useState, useRef, useEffect } from "react";
import { Typewriter } from "react-simple-typewriter";

const inspirationalMessages = [
  "“In the grim darkness of the far future, there is only war.”",
  "“The Emperor protects those who dare.”",
  "“Faith and steel, brothers, are our shield.”",
  "“Fortune favors the bold.”",
  "“Courage is the armor of the soul.”",
  "“No fear, no mercy, only victory.”",
  "“Hope is the first step on the road to disappointment — use it wisely.”",
  "“The machine spirit guides our hands.”",
  "“Duty above all, brothers.”"
];

const generateMissionName = () => {
  const chapters = ["Ultramarines", "Blood Angels", "Dark Angels", "Space Wolves", "Deathwatch", "Imperial Fists"];
  const planets = ["Calth", "Prospero", "Cadia", "Macragge", "Fenris", "Vostroya"];
  const operations = ["Purge", "Extermination", "Recon", "Defense", "Retrieval", "Interrogation"];
  const relics = ["the Omnissiah's Boltgun", "the Emperor's Banner", "Terminator Armor", "The Black Sword", "Relic of the Chapter"];
  const enemies = ["Heretic", "Ork", "Tyranid", "Chaos Cult", "Necron", "Daemons of Chaos"];

  const op = operations[Math.floor(Math.random() * operations.length)];
  const planet = planets[Math.floor(Math.random() * planets.length)];
  const chapter = chapters[Math.floor(Math.random() * chapters.length)];
  const relic = relics[Math.floor(Math.random() * relics.length)];
  const enemy = enemies[Math.floor(Math.random() * enemies.length)];

  return `${op} on ${planet} by ${chapter} with ${relic} vs ${enemy}`;
};

// 🔹 Fix: getSymbol function
const getSymbol = (field) => {
  switch (field) {
    case "primus": return "⚔️";
    case "secundus": return "🛡️";
    case "targets": 
    case "targetsofopportunity": // <-- added
      return "🎯";
    default: return "";
  }
};

export default function App() {
  const [primus, setPrimus] = useState("");
  const [secundus, setSecundus] = useState("");
  const [targets, setTargets] = useState("");
  const [log, setLog] = useState([]);
  const logRef = useRef(null);

  const pulseGlow = {
    animation: "pulse 1s infinite",
    fontWeight: "bold"
  };

  useEffect(() => {
    const styleTag = document.createElement("style");
    styleTag.innerHTML = `
      @keyframes pulse {
        0% { text-shadow: 0 0 5px #00ff66; }
        50% { text-shadow: 0 0 20px #00ff66, 0 0 30px #00ff66; }
        100% { text-shadow: 0 0 5px #00ff66; }
      }
      @keyframes pulseHeader {
        0% { text-shadow: 0 0 10px #00ff66, 0 0 20px #ffffff; }
        50% { text-shadow: 0 0 25px #00ff66, 0 0 40px #ffffff; }
        100% { text-shadow: 0 0 10px #00ff66, 0 0 20px #ffffff; }
      }
    `;
    document.head.appendChild(styleTag);
  }, []);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [log]);

  const playKeystroke = () => {
    const audio = new Audio("/keystroke.mp3"); // 🔹 Fixed path
    audio.volume = 0.2;
    audio.play().catch(() => {});
  };

  const appendLog = async (entries, delay = 400) => {
    for (const entry of entries) {
      setLog((prev) => [...prev, entry]);
      await new Promise((r) => setTimeout(r, delay));
    }
  };

  const heroIcons = ["🗡️", "🛡️", "⚡", "🔱", "🔥"];
  const randomHeroMessage = () => {
    const icon = heroIcons[Math.floor(Math.random() * heroIcons.length)];
    const message = inspirationalMessages[Math.floor(Math.random() * inspirationalMessages.length)];
    return `${icon} ${message} ${icon}`;
  };

  const appendProgress = async (message, totalLength = 20, delay = 100) => {
    const entry = { type: "progress", message, totalLength, current: 0 };
    setLog((prev) => [...prev, entry]);

    for (let i = 1; i <= totalLength; i++) {
      await new Promise((r) => setTimeout(r, delay));
      setLog((prev) =>
        prev.map((e, idx) =>
          idx === prev.length - 1 ? { ...e, current: i } : e
        )
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!primus && !secundus && !targets) {
      setLog([
        {
          type: "inspiration",
          text: "+++ No input detected. The machine spirit awaits your directive, Inquisitor... +++",
        },
      ]);
      return;
    }

    setLog([]);

    const typedPrimus = primus;
    const typedSecundus = secundus;
    const typedTargets = targets;

    await appendLog([{ type: "inspiration", text: randomHeroMessage() }], 300);

    const missionsEntry = {
      type: "missions",
      primus: primus ? generateMissionName() : null,
      secundus: secundus ? generateMissionName() : null,
      targets: targets ? generateMissionName() : null,
      userPrimus: typedPrimus,
      userSecundus: typedSecundus,
      userTargets: typedTargets,
      completed: { primus: false, secundus: false, targets: false },
    };

    if (primus) await appendProgress("Uploading Primus mission...");
    if (secundus) await appendProgress("Uploading Secundus mission...");
    if (targets) await appendProgress("Uploading Targets of Opportunity...", 15, 80);

    await appendLog([missionsEntry], 300);

    setPrimus("");
    setSecundus("");
    setTargets("");
  };

  const toggleCompleted = (index, field) => {
    setLog(prevLog => {
      const newLog = [...prevLog];
      const entry = { ...newLog[index] };
      const wasCompleted = entry.completed[field];
      const nowCompleted = !wasCompleted;

      // Update completion state
      entry.completed = { ...entry.completed, [field]: nowCompleted };
      newLog[index] = entry;

      // Build the normal completion/reinstated message
      const symbol = getSymbol(field);
      const message = nowCompleted
        ? `${symbol} ${field.charAt(0).toUpperCase() + field.slice(1)} mission completed: "${entry[field] || ''}"`
        : `${symbol} ${field.charAt(0).toUpperCase() + field.slice(1)} mission reinstated: "${entry[field] || ''}"`;

      // Add that to the log
      newLog.push({
        type: "completion",
        text: message,
        reinstated: !nowCompleted,
      });

      // 🔹 Check if *all* missions are complete now
      const allCompleted =
        entry.completed.primus &&
        entry.completed.secundus &&
        entry.completed.targets;

      if (allCompleted) {
        newLog.push({
          type: "completion",
          text: "+++ All missions complete. Glory to the Emperor! Stand down, brothers — the day is won. Rest and honor await. ✊ +++",
          reinstated: false,
        });
      }

      return newLog;
    });
  };

  return (
    <div
      style={{
        position: "relative",
        backgroundColor: "#001a00",
        backgroundImage: "url('/public/marine.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "'Share Tech Mono', monospace",
        color: "#00ff66",
        textShadow: "0 0 8px #00ff66",
        padding: "2rem",
        overflow: "hidden",
        letterSpacing: "0.15em",
        boxSizing: "border-box"
      }}
    >
      {/* CRT scanlines */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          background:
            "repeating-linear-gradient(rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 2px)",
          zIndex: 0
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          zIndex: 1,
          marginBottom: "2rem",
        }}
      >
        <img
          src="/deathwatch.jpg"
          alt="Deathwatch Logo"
          style={{
            width: "60px",
            height: "60px",
            objectFit: "cover",
            border: "none",
            padding: 0,
            boxShadow: "0 0 10px #ffffff",
          }}
        />
        <h1
          style={{
            margin: 0,
            letterSpacing: "0.25em",
            fontSize: "2rem",
            fontWeight: "bold",
            color: "#00ff66",
            textShadow: `0 0 5px #00ff66, 0 0 10px #00ff66, 0 0 20px #ffffff, 0 0 30px #00ff66`,
            animation: "pulseHeader 1.5s infinite alternate"
          }}
        >
          +++ Black Shield Command +++
        </h1>
        <img
          src="/deathwatch.jpg"
          alt="Deathwatch Logo"
          style={{
            width: "60px",
            height: "60px",
            objectFit: "cover",
            border: "none",
            padding: 0,
            boxShadow: "0 0 10px #ffffff",
          }}
        />
      </div>

      <form onSubmit={handleSubmit} style={{ zIndex: 1, width: "95%" }}>
        <div style={{ display: "flex", alignItems: "stretch", gap: "1rem", width: "100%" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
            {["Primus", "Secundus", "Targets of Opportunity"].map((label, idx) => {
              const symbol = getSymbol(label.toLowerCase().replace(/ /g, ""));
              return (
                <div key={idx}>
                  <label>
                    {symbol} {label}:
                    <input
                      type="text"
                      value={label === "Primus" ? primus : label === "Secundus" ? secundus : targets}
                      onChange={(e) =>
                        label === "Primus"
                          ? setPrimus(e.target.value)
                          : label === "Secundus"
                          ? setSecundus(e.target.value)
                          : setTargets(e.target.value)
                      }
                      onKeyDown={playKeystroke}
                      style={{
                        width: "100%",
                        backgroundColor: "#001100",
                        color: "#00ff66",
                        border: "1px solid #00ff66",
                        fontFamily: "'Share Tech Mono', monospace",
                        padding: "0.3rem 0.5rem",
                        marginTop: "0.2rem",
                        letterSpacing: "0.15em",
                        outline: "none",
                      }}
                    />
                  </label>
                </div>
              );
            })}

            <button
              type="submit"
              style={{
                background: "#003300",
                color: "#00ff66",
                border: "1px solid #00ff66",
                padding: "0.5rem 1rem",
                cursor: "pointer",
                fontFamily: "'Share Tech Mono', monospace"
              }}
            >
              Submit Mission
            </button>
          </div>
        </div>
      </form>

      <div
        ref={logRef}
        style={{
          marginTop: "2rem",
          padding: "1rem",
          border: "1px solid #00ff66",
          width: "95%",
          minHeight: "350px",
          backgroundColor: "#001100",
          boxShadow: "0 0 20px #00ff66",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: "0.15em",
          overflowY: "auto",
          zIndex: 1
        }}
      >
      {log.map((entry, idx) => {
        const jitter = Math.random() * 2 - 1;
        const styleJitter = { transform: `translateY(${jitter}px)` };

        if (entry.type === "missions") {
          return (
            <div key={idx} style={{ margin: "0.2rem 0", transform: `translateY(${jitter}px)` }}>
              {["primus", "secundus", "targets"].map((field) => (
                <div key={field} style={{ marginBottom: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                    <input
                      type="checkbox"
                      checked={entry.completed[field]}
                      onChange={() => toggleCompleted(idx, field)}
                    />
                    <span
                      style={{
                        fontWeight: "bold",
                        color: "#00ffcc",
                        minWidth: "80px",
                        ...(entry.completed[field] ? { opacity: 0.5, textDecoration: "line-through" } : {}),
                      }}
                    >
                      {getSymbol(field)} {field.charAt(0).toUpperCase() + field.slice(1)}:
                    </span>
                    <span
                      style={{
                        ...(entry.completed[field] ? { opacity: 0.5, textDecoration: "line-through" } : {}),
                      }}
                    >
                      {entry[field] ? (
                        <Typewriter
                          words={[entry[field]]}
                          loop={1}
                          cursor
                          cursorStyle="|"
                          typeSpeed={30}
                          onType={playKeystroke}
                        />
                      ) : (
                        <span style={{ color: "#ff9933", fontStyle: "italic" }}>
                          +++ No {field} mission input detected +++
                        </span>
                      )}
                    </span>
                  </div>
                  {entry[`user${field.charAt(0).toUpperCase() + field.slice(1)}`] && (
                    <div
                      style={{
                        marginLeft: "80px",
                        color: "#ff9933",
                        ...pulseGlow,
                        ...(entry.completed[field] ? { opacity: 0.5, textDecoration: "line-through" } : {}),
                      }}
                    >
                      {entry[`user${field.charAt(0).toUpperCase() + field.slice(1)}`]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        } else if (entry.type === "progress") {
          const totalBlocks = entry.totalLength;
          const filledBlocks = Math.floor(entry.current);
          const barChars = Array.from({ length: totalBlocks }, (_, i) =>
            i < filledBlocks ? "▓" : "░"
          ).join("");

          return (
            <p key={idx} style={{ margin: "0.2rem 0", display: "flex", alignItems: "center" }}>
              <span style={{ flex: 1 }}>{entry.message}</span>
              <span
                style={{
                  marginLeft: "1rem",
                  fontFamily: "'Share Tech Mono', monospace",
                  color: "#00ff66",
                  letterSpacing: "0.05em",
                  whiteSpace: "pre",
                }}
              >
                [{barChars}] {Math.round((entry.current / entry.totalLength) * 100)}%
              </span>
            </p>
          );
        } else if (entry.type === "loading") {
          return <p key={idx} style={{ margin: "0.2rem 0", ...styleJitter }}>{entry.text}|</p>;
        } else if (entry.type === "inspiration") {
          return (
            <p key={idx} style={{ marginTop: "0.5rem", fontStyle: "italic", ...styleJitter }}>
              {entry.text}
            </p>
          );
        } else if (entry.type === "completion") {
          const isGlory = entry.text.includes("All missions complete");
          return (
            <p
              key={idx}
              className={isGlory ? "flash" : ""}
              style={{
                margin: "0.2rem 0",
                fontStyle: "italic",
                color: isGlory
                  ? "#ffd700" // gold
                  : entry.reinstated
                  ? "#ff6666" // red for reinstated
                  : "#00ffcc", // cyan for completion
                textAlign: isGlory ? "center" : "left",
                fontWeight: isGlory ? "bold" : "normal",
                textShadow: isGlory
                  ? "0 0 10px #ffef9f, 0 0 20px #ffffaa"
                  : "0 0 5px #00ffcc",
                letterSpacing: isGlory ? "0.08em" : "0.05em",
                transform: `translateY(${Math.random() * 2 - 1}px)`,
                transition: "opacity 0.3s ease-in-out",
                opacity: 0.9,
              }}
            >
              {entry.text}
            </p>
          );
        } else return null;
      })}
      </div>
    </div>
  );
}
