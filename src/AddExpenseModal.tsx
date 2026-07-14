// ============================================
// NeuroSpend — Add / Edit Expense Modal
// ============================================

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { Expense, CategoryType } from './types';
import { CATEGORIES } from './constants';
import { CloseIcon } from './Icons';
import CustomSelect from './CustomSelect';
import CategoryIcon from './CategoryIcon';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id'>) => void;
  editingExpense?: Expense | null;
  currencySymbol?: string;
}

interface FormState {
  name: string;
  amount: string;
  category: CategoryType;
  date: string;
  note: string;
}

type FormField = keyof FormState;
type FormErrors = Partial<Record<FormField, string>>;

function getInitialFormState(editingExpense?: Expense | null): FormState {
  if (editingExpense) {
    return {
      name: editingExpense.name,
      amount: editingExpense.amount.toString(),
      category: editingExpense.category,
      date: editingExpense.date.split('T')[0],
      note: editingExpense.note || '',
    };
  }
  return {
    name: '',
    amount: '',
    category: 'food',
    date: new Date().toISOString().split('T')[0],
    note: '',
  };
}

function validateForm(state: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!state.name.trim()) {
    errors.name = 'Please enter an expense name';
  }
  const parsed = parseFloat(state.amount);
  if (!state.amount || Number.isNaN(parsed) || parsed <= 0) {
    errors.amount = 'Enter a valid amount greater than 0';
  }
  if (!state.date) {
    errors.date = 'Please select a date';
  }
  return errors;
}

interface ExpenseFormProps {
  initialState: FormState;
  editingExpense?: Expense | null;
  currencySymbol: string;
  onClose: () => void;
  onSave: (expense: Omit<Expense, 'id'>) => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  initialState,
  editingExpense,
  currencySymbol,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FormField, boolean>>>({});
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => nameRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, []);

  const categoryOptions = useMemo(
    () =>
      (Object.keys(CATEGORIES) as CategoryType[]).map(key => ({
        value: key,
        label: CATEGORIES[key].label,
        icon: (
          <CategoryIcon
            category={key}
            size={14}
            containerSize={28}
            borderRadius={8}
          />
        ),
      })),
    [],
  );

  const updateField = <K extends FormField>(field: K, value: FormState[K]) => {
    setForm(prev => {
      const next = { ...prev, [field]: value };
      if (touched[field] && (field === 'name' || field === 'amount' || field === 'date')) {
        const fieldErrors = validateForm(next);
        const fieldError = fieldErrors[field];
        setErrors(err => ({ ...err, [field]: fieldError }));
      }
      return next;
    });
  };

  const handleBlur = (field: FormField) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const fieldErrors = validateForm(form);
    const fieldError = fieldErrors[field];
    setErrors(prev => ({ ...prev, [field]: fieldError }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(form);
    setErrors(validationErrors);
    setTouched({ name: true, amount: true, date: true, category: true, note: true });
    if (Object.keys(validationErrors).length > 0) return;

    onSave({
      name: form.name.trim(),
      amount: parseFloat(parseFloat(form.amount).toFixed(2)),
      category: form.category,
      date: new Date(form.date).toISOString(),
      note: form.note.trim() || undefined,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="expense-form" noValidate>
      <div className="modal-body">
        <div className="form-group">
          <label className="form-label" htmlFor="expense-name">Name</label>
          <input
            ref={nameRef}
            id="expense-name"
            className={`form-input${errors.name && touched.name ? ' is-error' : ''}`}
            type="text"
            placeholder="e.g., Coffee at Blue Bottle"
            value={form.name}
            onChange={e => updateField('name', e.target.value)}
            onBlur={() => handleBlur('name')}
            aria-invalid={!!errors.name && !!touched.name}
            aria-describedby={errors.name ? 'expense-name-error' : undefined}
          />
          {errors.name && touched.name && (
            <p id="expense-name-error" className="form-error" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label" htmlFor="expense-amount">Amount</label>
            <div className={`form-amount-wrapper${errors.amount && touched.amount ? ' is-error' : ''}`}>
              <span className="form-amount-prefix" aria-hidden="true">{currencySymbol}</span>
              <input
                id="expense-amount"
                className="form-input form-amount-input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={e => updateField('amount', e.target.value)}
                onBlur={() => handleBlur('amount')}
                aria-invalid={!!errors.amount && !!touched.amount}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              />
            </div>
            {errors.amount && touched.amount && (
              <p id="expense-amount-error" className="form-error" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="expense-date">Date</label>
            <input
              id="expense-date"
              className={`form-input${errors.date && touched.date ? ' is-error' : ''}`}
              type="date"
              value={form.date}
              onChange={e => updateField('date', e.target.value)}
              onBlur={() => handleBlur('date')}
              aria-invalid={!!errors.date && !!touched.date}
              aria-describedby={errors.date ? 'expense-date-error' : undefined}
            />
            {errors.date && touched.date && (
              <p id="expense-date-error" className="form-error" role="alert">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="expense-category">Category</label>
          <CustomSelect
            id="expense-category"
            value={form.category}
            onChange={v => updateField('category', v as CategoryType)}
            options={categoryOptions}
            fullWidth
          />
        </div>

        <div className="form-group form-group-last">
          <label className="form-label" htmlFor="expense-note">Note (optional)</label>
          <input
            id="expense-note"
            className="form-input"
            type="text"
            placeholder="Add a note..."
            value={form.note}
            onChange={e => updateField('note', e.target.value)}
          />
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" id="save-expense-btn">
          {editingExpense ? 'Update' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExpense,
  currencySymbol = '$',
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }
    if (e.key !== 'Tab' || !modalRef.current) return;

    const focusable = Array.from(
      modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter(el => el.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement;
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, handleKeyDown]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!isOpen) return null;

  const formKey = editingExpense?.id ?? 'new-expense';

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">
            {editingExpense ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="Close modal">
            <CloseIcon size={18} />
          </button>
        </div>

        <ExpenseForm
          key={formKey}
          initialState={getInitialFormState(editingExpense)}
          editingExpense={editingExpense}
          currencySymbol={currencySymbol}
          onClose={onClose}
          onSave={onSave}
        />
      </div>
    </div>
  );
};

export default AddExpenseModal;
