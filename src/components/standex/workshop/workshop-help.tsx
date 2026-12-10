import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookOpen, CircleHelp, Send, X } from "lucide-react";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { HELP_TOPICS, type HelpAnswer, type HelpMessage } from "@/lib/standex/workshop-help";
import { requestWorkshopHelp } from "@/lib/standex/workshop-help-client";
import { Button } from "@/components/ui/button";

type Entry = HelpMessage & { sources?: HelpAnswer["sources"] };
// These topics are documented in the answer, but have no dedicated tour step.
// Do not send a saving question to Import or transparency to Display checkboxes.
const tourSources = (sources: HelpAnswer["sources"]) =>
  sources.filter((id) => id !== "save" && id !== "transparency");
export function WorkshopHelp({
  active,
  modelLoaded,
  externalAllowed,
  triggerRef,
  onGuide,
}: {
  active: boolean;
  modelLoaded: boolean;
  externalAllowed: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onGuide: (tour?: "sensor" | "model", step?: number) => void;
}) {
  const locale = useLocale();
  const [open, setOpen] = useState(false),
    [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Entry[]>([]),
    [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null),
    generation = useRef(0);
  const conversation = useRef<HTMLDivElement | null>(null);
  const latestAnswer = useRef<HTMLElement>(null);
  const readingPosition = useRef(0);
  const bindConversation = useCallback((node: HTMLDivElement | null) => {
    conversation.current = node;
    if (node) node.scrollTop = readingPosition.current;
  }, []);
  const cancel = () => {
    generation.current++;
    request.current?.abort();
    request.current = null;
    setBusy(false);
  };
  const changeOpen = (value: boolean) => {
    if (!value) cancel();
    setOpen(value);
  };
  useEffect(() => {
    if (!active) changeOpen(false);
  }, [active]);
  useEffect(() => {
    if (!externalAllowed) {
      cancel();
      setMessages([]);
      setQuestion("");
      setError(null);
    }
  }, [externalAllowed]);
  useEffect(
    () => () => {
      generation.current++;
      request.current?.abort();
    },
    [],
  );
  useLayoutEffect(() => {
    if (!messages.length) readingPosition.current = 0;
    const panel = conversation.current;
    if (!panel) return;
    // Reveal the beginning of a new answer, within the log only. A long reply
    // must not jump to its end or move the dialog/page. Reopening restores reading.
    const answer = latestAnswer.current;
    panel.scrollTop = answer
      ? Math.max(0, panel.scrollTop + answer.getBoundingClientRect().top - panel.getBoundingClientRect().top - panel.clientTop)
      : 0;
    readingPosition.current = panel.scrollTop;
  }, [messages]);
  const guide = (tour?: "sensor" | "model", step?: number) => {
    changeOpen(false);
    onGuide(tour, step);
  };
  const submit = async () => {
    if (!question.trim() || busy || !externalAllowed || !active) return;
    cancel();
    const seq = generation.current,
      abort = new AbortController();
    request.current = abort;
    setBusy(true);
    setError(null);
    const asked = question.trim();
    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }));
    while (history.reduce((n, m) => n + m.content.length, 0) > 16000) history.shift();
    try {
      const answer = await requestWorkshopHelp(
        { question: asked, locale, history, modelLoaded, consent: true, nda: false },
        abort.signal,
      );
      if (seq !== generation.current || abort.signal.aborted) return;
      setMessages((previous) => [
        ...previous.slice(-10),
        { role: "user", content: asked },
        { role: "assistant", content: answer.answer, sources: answer.sources },
      ]);
      setQuestion("");
    } catch (e) {
      if (seq === generation.current && !abort.signal.aborted)
        setError(
          e instanceof Error && e.message === "RATE_LIMITED"
            ? t("La limite de questions est atteinte. Réessayez plus tard ou ouvrez le guide.")
            : t("L’assistant est momentanément indisponible. Le guide reste accessible."),
        );
    } finally {
      if (seq === generation.current) {
        setBusy(false);
        request.current = null;
      }
    }
  };
  return (
    <Dialog.Root modal={false} open={open && active} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className="mw-help-launcher"
          aria-label={t("Aide de l’atelier")}
          title={t("Aide de l’atelier")}
        >
          <CircleHelp size={26} aria-hidden="true" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          className="ss-help-dialog mw-help-dialog"
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            changeOpen(false);
          }}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <header className="ss-help-heading">
            <Dialog.Title className="t-title-s">{t("Aide de l’atelier")}</Dialog.Title>
            <Dialog.Description className="t-body">
              {t("Une question sur les commandes ou les étapes du montage ?")}
            </Dialog.Description>
          </header>
          <Dialog.Close asChild>
            <button className="ss-help-close" aria-label={t("Fermer l’aide")}>
              <X size={20} aria-hidden="true" />
            </button>
          </Dialog.Close>
          <Button variant="secondary" onClick={() => guide()}>
            <BookOpen size={18} aria-hidden="true" />
            {t("Revoir le guide")}
          </Button>
          <div
            ref={bindConversation}
            className="mw-help-conversation"
            role="log"
            aria-label={t("Conversation avec l’assistant")}
            aria-live="polite"
            aria-relevant="additions"
            onScroll={(event) => { readingPosition.current = event.currentTarget.scrollTop; }}
          >
            {messages.map((message, index) => (
              <article key={index} ref={message.role === "assistant" && index === messages.length - 1 ? latestAnswer : undefined} className="mw-help-message" data-role={message.role}>
                <strong className="t-caption">
                  {t(message.role === "user" ? "Vous" : "Assistant de l’atelier")}
                </strong>
                <p className="t-body">{message.content}</p>
                {message.sources && tourSources(message.sources).length > 0 && (
                  <div className="mw-help-sources">
                    <span className="t-caption">{t("Voir dans le guide")}</span>
                    {tourSources(message.sources).map((id) => {
                      const topic = HELP_TOPICS.find((item) => item.id === id)!;
                      return (
                        <button
                          key={id}
                          type="button"
                          className="t-caption"
                          onClick={() =>
                            guide(
                              topic.tour === "model" && !modelLoaded ? "sensor" : topic.tour,
                              topic.tour === "model" && !modelLoaded ? 6 : topic.step,
                            )
                          }
                        >
                          {t(topic.title)}
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            ))}
            {busy && (
              <p className="t-body" role="status">
                {t("L’assistant prépare sa réponse…")}
              </p>
            )}
          </div>
          {!messages.length && (
            <div className="mw-help-suggestions">
              {[t("Comment déplacer la vue ?"), t("Comment enregistrer ma démonstration ?")].map(
                (label) => (
                  <button
                    key={label}
                    type="button"
                    className="t-caption"
                    disabled={!externalAllowed || busy}
                    onClick={() => setQuestion(label)}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          )}
          <form
            className="mw-help-form"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            {externalAllowed ? (
              <p className="t-caption">
                {t(
                  "En envoyant, vous transmettez cette conversation à Claude (Anthropic). Votre fichier 3D et votre dossier ne sont pas transmis.",
                )}
              </p>
            ) : (
              <p className="notice-info t-caption">
                {t(
                  "L’assistant externe est désactivé pour ce projet sous confidentialité. Le guide reste accessible.",
                )}
              </p>
            )}
            <label className="t-label">
              {t("Votre question")}
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                maxLength={2000}
                rows={3}
                disabled={!externalAllowed || busy}
              />
            </label>
            {error && (
              <p className="notice-info t-caption" role="alert">
                {error}
              </p>
            )}
            <div className="mw-help-actions">
              <button
                type="button"
                className="t-caption"
                onClick={() => {
                  cancel();
                  setMessages([]);
                  setQuestion("");
                  setError(null);
                }}
              >
                {t("Effacer la conversation")}
              </button>
              {busy ? (
                <Button type="button" variant="secondary" onClick={cancel}>
                  {t("Annuler")}
                </Button>
              ) : (
                <Button type="submit" disabled={!externalAllowed || !question.trim()}>
                  <Send size={18} aria-hidden="true" />
                  {t("Envoyer la question")}
                </Button>
              )}
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
