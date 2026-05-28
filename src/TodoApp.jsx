import { useState, useEffect, useRef } from "react";

let uid = 4;
const nextId = () => ++uid;

const INITIAL = [
  { id: 1, text: "NOTE #1", completed: false },
  { id: 2, text: "NOTE #2", completed: true },
  { id: 3, text: "NOTE #3", completed: false },
];

function EmptyIllustration({ dark }) {
  const fg = dark ? "#7c7fff" : "#6c63ff";
  const sk = dark ? "#555" : "#ddd";
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
      <rect
        x="25"
        y="30"
        width="70"
        height="80"
        rx="6"
        fill={dark ? "#2a2a3e" : "#f0f0ff"}
        stroke={sk}
        strokeWidth="1.5"
      />
      <rect
        x="30"
        y="25"
        width="70"
        height="80"
        rx="6"
        fill={dark ? "#232333" : "#e8e8ff"}
        stroke={sk}
        strokeWidth="1.5"
      />
      <rect
        x="35"
        y="20"
        width="70"
        height="80"
        rx="6"
        fill={dark ? "#1e1e2e" : "#fff"}
        stroke={fg}
        strokeWidth="1.5"
      />
      <line
        x1="46"
        y1="40"
        x2="94"
        y2="40"
        stroke={sk}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="46"
        y1="52"
        x2="94"
        y2="52"
        stroke={sk}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="46"
        y1="64"
        x2="78"
        y2="64"
        stroke={sk}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="82"
        cy="78"
        r="12"
        stroke={fg}
        strokeWidth="2.5"
        fill={dark ? "#2a2a40" : "#eeecff"}
      />
      <line
        x1="91"
        y1="87"
        x2="101"
        y2="97"
        stroke={fg}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TodoApp() {
  const [todos, setTodos] = useState(INITIAL);
  const [search, setSearch] = useState("");
  const [searchIsFocused, setSearchIsFocused] = useState(false);
  const [filter, setFilter] = useState("ALL");
  const [dropdownIsFocused, setDropdownIsFocused] = useState(false);
  const [dark, setDark] = useState(false);
  const [modal, setModal] = useState(null);
  const [noteInput, setNoteInput] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    if (modal !== null && textareaRef.current) textareaRef.current.focus();
  }, [modal]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const openAdd = () => {
    setNoteInput("");
    setModal("add");
  };
  const openEdit = (todo) => {
    setNoteInput(todo.text);
    setModal(todo);
  };
  const closeModal = () => setModal(null);

  const handleApply = () => {
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    if (modal === "add") {
      setTodos((prev) => [
        ...prev,
        { id: nextId(), text: trimmed, completed: false },
      ]);
    } else {
      setTodos((prev) =>
        prev.map((t) => (t.id === modal.id ? { ...t, text: trimmed } : t)),
      );
    }
    closeModal();
  };

  const toggleTodo = (id) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );

  const deleteTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const visible = todos.filter((t) => {
    const matchSearch = t.text.toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "ALL"
        ? true
        : filter === "ACTIVE"
          ? !t.completed
          : t.completed;
    return matchSearch && matchFilter;
  });

  const T = dark ? DARK : LIGHT;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Kanit:wght@500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; }
        body { background: ${T.pageBg}; transition: background .3s; font-family: 'Inter', sans-serif; }
        input, textarea, button { font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
        .todo-row .row-actions { opacity: 0; transition: opacity .15s; }
        .todo-row:hover .row-actions { opacity: 1; }
        .todo-row { transition: background .15s; }
        .todo-row:hover { background: ${T.rowHover} !important; }
        .icon-btn { transition: transform .15s; background: none; border: none; cursor: pointer; padding: 0; display: flex; align-items: center; justify-content: center; }
        .icon-btn:hover { transform: scale(1.2); }
        .fab { transition: transform .15s, box-shadow .15s; }
        .fab:hover { transform: scale(1.08); box-shadow: 0 6px 24px rgba(108,99,255,.5) !important; }
        .fab:active { transform: scale(.96); }
        .filter-pill { cursor: pointer; border: none; font-size: 11px; font-weight: 700; letter-spacing: .06em; padding: 4px 12px; border-radius: 6px; transition: background .15s, color .15s; }
        .filter-select { font: inherit; }
        .filter-select option { background: #F7F7F7; color: #6C63FF; }
        .filter-select:focus { outline: none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px) scale(.97); } to { opacity:1; transform:translateY(0) scale(1); } }
        .modal-box { animation: fadeUp .2s ease; }
        @media (max-width: 520px) {
          .app-wrap { padding: 0 !important; align-items: flex-start !important; }
          .card { border-radius: 0 !important; min-height: 100vh !important; }
        }
      `}</style>

      <div
        className="app-wrap"
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 16px",
          background: T.pageBg,
          transition: "background .3s",
        }}
      >
        <div
          className="card"
          style={{
            width: "100%",
            maxWidth: 900,
            minHeight: 560,
            background: T.pageBg,
            borderRadius: 16,
            boxShadow: "none",
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
            transition: "background .3s, box-shadow .3s",
          }}
        >
          {/* HEADER */}
          <div style={{ padding: "24px 24px 0" }}>
            <h1
              style={{
                textAlign: "center",
                fontFamily: "Kanit, sans-serif",
                fontWeight: 500,
                fontSize: 26,
                lineHeight: "100%",
                letterSpacing: "0%",
                color: T.title,
                marginBottom: 18,
              }}
            >
              TODO LIST
            </h1>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 4,
                width: "100%",
                minHeight: 38,
              }}
            >
              <div
                style={{
                  flex: "1 1 595px",
                  minWidth: 220,
                  position: "relative",
                  minHeight: 38,
                  maxWidth: 595,
                }}
              >
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setSearchIsFocused(true)}
                  onBlur={() => setSearchIsFocused(false)}
                  placeholder="Search note..."
                  style={{
                    width: "100%",
                    height: 38,
                    padding: "8px 16px",
                    background: searchIsFocused
                      ? dark
                        ? "#252525"
                        : "#FFFFFF"
                      : T.inputBg,
                    border: `1px solid ${searchIsFocused ? (dark ? "#F7F7F7" : "#6C63FF") : T.border}`,
                    borderRadius: 5,
                    fontSize: 13,
                    color: searchIsFocused ? "#6C63FF" : T.text,
                    outline: "none",
                    boxShadow: searchIsFocused
                      ? "0px 0px 0px 0px #000000"
                      : "none",
                    transition: "border .2s, background .2s, color .2s",
                  }}
                />
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: searchIsFocused ? "#6C63FF" : T.placeholder,
                    pointerEvents: "none",
                  }}
                >
                  <circle
                    cx="6"
                    cy="6"
                    r="4.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="9.5"
                    y1="9.5"
                    x2="13"
                    y2="13"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <div
                  tabIndex={0}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) {
                      setDropdownIsFocused(false);
                    }
                  }}
                  style={{ position: "relative", display: "inline-flex" }}
                >
                  <button
                    type="button"
                    onClick={() => setDropdownIsFocused((prev) => !prev)}
                    style={{
                      width: 85,
                      height: 38,
                      padding: "0 10px",
                      borderRadius: 5,
                      border: dropdownIsFocused
                        ? "1px solid #F7F7F7"
                        : "1px solid #6C63FF",
                      background: "#6C63FF",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span>
                      {filter === "ALL"
                        ? "All"
                        : filter === "ACTIVE"
                          ? "Active"
                          : "Inactive"}
                    </span>
                    <svg
                      width="10"
                      height="6"
                      viewBox="0 0 10 6"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M1 1L5 5L9 1"
                        stroke="white"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                  {dropdownIsFocused && (
                    <div
                      style={{
                        position: "absolute",
                        top: 44,
                        left: 0,
                        width: 93,
                        minHeight: 84,
                        borderRadius: 16,
                        border: "1px solid #F7F7F7",
                        background: "#F7F7F7",
                        boxShadow: "0 8px 40px rgba(108,99,255,0.12)",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        zIndex: 20,
                      }}
                    >
                      {[
                        { value: "ALL", label: "All" },
                        { value: "ACTIVE", label: "Active" },
                        { value: "INACTIVE", label: "Inactive" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setFilter(option.value);
                            setDropdownIsFocused(false);
                          }}
                          style={{
                            width: "100%",
                            height: 28,
                            padding: "0 10px",
                            border: "none",
                            background:
                              filter === option.value
                                ? "#5850DD"
                                : "transparent",
                            color:
                              filter === option.value ? "#ffffff" : "#6C63FF",
                            textAlign: "left",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  className="icon-btn"
                  onClick={() => setDark((d) => !d)}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 5,
                    background: "#6C63FF",
                    border: `1px solid ${T.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0px 0px 4px 0px #6C63FF",
                    padding: 0,
                    cursor: "pointer",
                    color: "#fff",
                  }}
                >
                  <img
                    src={dark ? "/sun.png" : "/moon.png"}
                    alt={dark ? "Light mode" : "Dark mode"}
                    style={{ width: 22, height: 22, display: "block" }}
                  />
                </button>
              </div>
            </div>
          </div>

          <div
            style={{ height: 1, background: T.border, margin: "14px 0 0" }}
          />

          {/* LIST */}
          <div style={{ flex: 1, overflowY: "auto", paddingBottom: 64 }}>
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div style={{ width: "100%", maxWidth: 520, minWidth: 280 }}>
                {visible.length === 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "48px 24px",
                      gap: 12,
                    }}
                  >
                    <img
                      src="/empty.png"
                      alt="Empty"
                      style={{ width: 120, height: 120, objectFit: "contain" }}
                    />
                    <p
                      style={{
                        fontSize: 14,
                        color: T.textMuted,
                        fontWeight: 600,
                      }}
                    >
                      Empty
                    </p>
                  </div>
                ) : (
                  visible.map((todo) => (
                    <div
                      key={todo.id}
                      className="todo-row"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 24px",
                        background: "transparent",
                        borderBottom: `1px solid ${T.border}`,
                      }}
                    >
                      <div
                        onClick={() => toggleTodo(todo.id)}
                        style={{
                          width: 16,
                          height: 16,
                          flexShrink: 0,
                          cursor: "pointer",
                          border: todo.completed
                            ? "none"
                            : `2px solid ${T.checkBorder}`,
                          borderRadius: 3,
                          background: todo.completed
                            ? "#6c63ff"
                            : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "background .15s",
                        }}
                      >
                        {todo.completed && (
                          <svg
                            width="10"
                            height="8"
                            viewBox="0 0 10 8"
                            fill="none"
                          >
                            <path
                              d="M1 4L3.5 6.5L9 1"
                              stroke="white"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        style={{
                          flex: 1,
                          fontSize: 13,
                          fontWeight: 500,
                          color: todo.completed ? T.textMuted : T.text,
                          textDecoration: todo.completed
                            ? "line-through"
                            : "none",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {todo.text}
                      </span>
                      <div
                        className="row-actions"
                        style={{ display: "flex", gap: 8 }}
                      >
                        <button
                          className="icon-btn"
                          onClick={() => openEdit(todo)}
                          style={{ color: T.textMuted }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                          >
                            <path
                              d="M9.5 2.5L11.5 4.5L5 11H3V9L9.5 2.5Z"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => deleteTodo(todo.id)}
                          style={{ color: "#ff4757" }}
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 14 14"
                            fill="none"
                          >
                            <path
                              d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.8 7.5h6.4L11 4"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* FAB */}
          <button
            className="fab"
            onClick={openAdd}
            style={{
              position: "absolute",
              bottom: 20,
              right: 20,
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "#6c63ff",
              border: "none",
              cursor: "pointer",
              color: "#fff",
              fontSize: 26,
              fontWeight: 300,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0px 0px 4px 0px #6c63ff",
            }}
          >
            +
          </button>
        </div>
      </div>

      {/* MODAL */}
      {modal !== null && (
        <div
          onClick={closeModal}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(0,0,0,.45)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            className="modal-box"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 360,
              borderRadius: 12,
              background: T.modalBg,
              boxShadow: "0 12px 48px rgba(0,0,0,.3)",
              padding: "24px 20px",
              border: `1px solid ${T.border}`,
            }}
          >
            <h2
              style={{
                textAlign: "center",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: ".14em",
                color: T.title,
                marginBottom: 16,
              }}
            >
              {modal === "add" ? "NEW NOTE" : "EDIT NOTE"}
            </h2>
            <textarea
              ref={textareaRef}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Input your note..."
              rows={4}
              style={{
                width: "100%",
                padding: "10px 12px",
                background: T.inputBg,
                border: `1px solid ${T.border}`,
                borderRadius: 8,
                fontSize: 13,
                color: T.text,
                resize: "vertical",
                outline: "none",
                lineHeight: 1.6,
              }}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button
                onClick={closeModal}
                style={{
                  flex: 1,
                  padding: "9px 0",
                  borderRadius: 8,
                  border: `1px solid ${T.border}`,
                  background: "transparent",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: ".1em",
                  color: T.textMuted,
                  cursor: "pointer",
                }}
              >
                CANCEL
              </button>
              <button
                onClick={handleApply}
                disabled={!noteInput.trim()}
                style={{
                  flex: 1,
                  padding: "9px 0",
                  borderRadius: 8,
                  border: "none",
                  background: noteInput.trim() ? "#6c63ff" : T.border,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: ".1em",
                  color: noteInput.trim() ? "#fff" : T.textMuted,
                  cursor: noteInput.trim() ? "pointer" : "not-allowed",
                }}
              >
                APPLY
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const LIGHT = {
  pageBg: "#F7F7F7",
  cardBg: "#F7F7F7",
  modalBg: "#ffffff",
  title: "#1a1a2e",
  text: "#2d2d44",
  textMuted: "#9096a8",
  placeholder: "#b0b5c3",
  border: "#e8e8f0",
  inputBg: "#f8f8fc",
  pillBg: "#f0f0f8",
  rowHover: "#f8f8ff",
  checkBorder: "#c0c5d5",
};
const DARK = {
  pageBg: "#252525",
  cardBg: "#252525",
  modalBg: "#252525",
  title: "#F7F7F7",
  text: "#FFFFFF",
  textMuted: "#D8D8D8",
  placeholder: "#B0B0B0",
  border: "#F7F7F7",
  inputBg: "#252525",
  pillBg: "#2e2e48",
  rowHover: "#2a2a44",
  checkBorder: "#F7F7F7",
};
