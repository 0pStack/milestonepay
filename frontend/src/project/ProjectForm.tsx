import {
  type FormEvent,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router";
import { Field } from "../components/Field";
import { PlateButton } from "../components/PlateButton";
import { PlateLink } from "../components/PlateLink";
import { TxStatus } from "../components/TxStatus";
import { formCopy } from "../content/projectCopy";
import { createProject } from "../contract/escrowService";
import { formatEth } from "../lib/format";
import {
  MAX_MILESTONES,
  type NewProjectForm,
  liveTotal,
  validateNewProject,
} from "../lib/newProject";
import { useTransaction } from "../lib/useTransaction";
import { useConnected } from "../wallet/walletContext";

type TextKey = "title" | "freelancer" | "arbiter";

const EMPTY_FORM: NewProjectForm = {
  title: "",
  freelancer: "",
  arbiter: "",
  amounts: [""],
};

export function ProjectForm(): ReactElement {
  const { account, escrow } = useConnected();
  const navigate = useNavigate();
  const { tx, busy, run } = useTransaction();
  const locked =
    busy || tx.status === "unconfirmed" || tx.status === "confirmed";
  const mounted = useRef(true);
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const [form, setForm] = useState<NewProjectForm>(EMPTY_FORM);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (focusNext.current !== null) {
      document.getElementById(focusNext.current)?.focus();
      focusNext.current = null;
    }
  }, [form.amounts.length]);

  const validation = validateNewProject(form, account);
  const errors = attempted && !validation.ok ? validation.errors : {};
  const total = liveTotal(form.amounts);

  const setText = (key: TextKey) => (value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const setAmount = (index: number) => (value: string) => {
    setForm((previous) => ({
      ...previous,
      amounts: previous.amounts.map((amount, at) =>
        at === index ? value : amount,
      ),
    }));
  };

  const addMilestone = (): void => {
    focusNext.current = `np-amount-${form.amounts.length}`;
    setForm((previous) => ({
      ...previous,
      amounts: [...previous.amounts, ""],
    }));
  };

  const removeMilestone = (): void => {
    focusNext.current = `np-amount-${form.amounts.length - 2}`;
    setForm((previous) => ({
      ...previous,
      amounts: previous.amounts.slice(0, -1),
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();
    setAttempted(true);
    if (!validation.ok) {
      const first = Object.keys(validation.errors)[0];
      if (first !== undefined) {
        document.getElementById(`np-${first}`)?.focus();
      }
      return;
    }
    const result = await run(formCopy.action, (onSent) =>
      createProject(escrow, validation.input, onSent),
    );
    if (result.ok && mounted.current) {
      const target =
        result.value === null ? "/projects" : `/projects/${result.value}`;
      await navigate(target, { viewTransition: true });
    }
  };

  return (
    <form
      className="np-form"
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
    >
      <Field
        id="np-title"
        label={formCopy.title}
        hint={formCopy.titleHint}
        value={form.title}
        onChange={setText("title")}
        error={errors.title}
      />
      <Field
        id="np-freelancer"
        label={formCopy.freelancer}
        hint={formCopy.freelancerHint}
        value={form.freelancer}
        onChange={setText("freelancer")}
        error={errors.freelancer}
        placeholder="0x…"
      />
      <Field
        id="np-arbiter"
        label={formCopy.arbiter}
        hint={formCopy.arbiterHint}
        value={form.arbiter}
        onChange={setText("arbiter")}
        error={errors.arbiter}
        placeholder="0x…"
      />
      <fieldset className="np-form__milestones">
        <legend className="sheet-label np-form__legend">
          {formCopy.milestones}
        </legend>
        <div className="np-form__rows">
          {form.amounts.map((amount, index) => (
            <Field
              key={index}
              id={`np-amount-${index}`}
              label={formCopy.amount(index)}
              value={amount}
              onChange={setAmount(index)}
              error={errors[`amount-${index}`]}
              inputMode="decimal"
              placeholder="0.5"
            />
          ))}
        </div>
        <div className="np-form__row-tools">
          <PlateButton
            small
            variant="ghost"
            disabled={locked || form.amounts.length >= MAX_MILESTONES}
            onClick={addMilestone}
          >
            {formCopy.add}
          </PlateButton>
          {form.amounts.length > 1 && (
            <PlateButton
              small
              variant="ghost"
              disabled={locked}
              onClick={removeMilestone}
            >
              {formCopy.remove}
            </PlateButton>
          )}
        </div>
      </fieldset>
      <p className="np-form__total">
        <span>{formCopy.total}</span>
        <span className="np-form__total-amount">{formatEth(total)}</span>
      </p>
      <PlateButton type="submit" disabled={locked}>
        {formCopy.submit}
      </PlateButton>
      <TxStatus tx={tx} />
      {tx.status === "unconfirmed" && (
        <div className="np-form__check">
          <p>{formCopy.checkText}</p>
          <PlateLink to="/projects" variant="ghost">
            {formCopy.checkProjects}
          </PlateLink>
        </div>
      )}
    </form>
  );
}
