// ============================================
// NeuroSpend — Custom Select Dropdown
// Accessible, keyboard-navigable, animated
// ============================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  id?: string;
  style?: React.CSSProperties;
  className?: string;
  placeholder?: string;
  fullWidth?: boolean;
}

const CustomSelect: React.FC<CustomSelectProps> = ({
  options,
  value,
  onChange,
  id,
  style,
  className = '',
  placeholder = 'Select…',
  fullWidth = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selectedOption = options.find(o => o.value === value);

  const openDropdown = useCallback(() => {
    const idx = options.findIndex(o => o.value === value);
    setHighlighted(idx >= 0 ? idx : 0);
    setIsOpen(true);
  }, [options, value]);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Close when clicking outside
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [closeDropdown]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (!isOpen || highlighted < 0 || !listRef.current) return;
    const el = listRef.current.children[highlighted] as HTMLElement;
    el?.scrollIntoView({ block: 'nearest' });
  }, [highlighted, isOpen]);

  const commit = useCallback((optionValue: string) => {
    onChange(optionValue);
    closeDropdown();
    triggerRef.current?.focus();
  }, [onChange, closeDropdown]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        openDropdown();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlighted(h => Math.min(h + 1, options.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlighted(h => Math.max(h - 1, 0));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (highlighted >= 0 && highlighted < options.length) {
          commit(options[highlighted].value);
        }
        break;
      case 'Escape':
      case 'Tab':
        closeDropdown();
        break;
    }
  }, [isOpen, highlighted, options, commit, openDropdown, closeDropdown]);

  const renderOptionContent = (opt: SelectOption) => (
    <>
      {opt.icon && <span className="ns-select-option-icon">{opt.icon}</span>}
      <span className="ns-select-option-label">{opt.label}</span>
    </>
  );

  return (
    <div
      ref={containerRef}
      className={`ns-select${fullWidth ? ' ns-select-full' : ''} ${className}`.trim()}
      style={style}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={`ns-select-trigger${isOpen ? ' is-open' : ''}`}
        onClick={() => (isOpen ? closeDropdown() : openDropdown())}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={selectedOption?.label ?? placeholder}
      >
        <span className="ns-select-value">
          {selectedOption ? (
            <span className="ns-select-value-content">
              {selectedOption.icon && (
                <span className="ns-select-value-icon">{selectedOption.icon}</span>
              )}
              <span>{selectedOption.label}</span>
            </span>
          ) : (
            placeholder
          )}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={2.2}
          className={`ns-select-chevron${isOpen ? ' is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          ref={listRef}
          role="listbox"
          className="ns-select-panel"
          aria-activedescendant={
            highlighted >= 0 ? `ns-opt-${options[highlighted].value}` : undefined
          }
          onKeyDown={handleKeyDown}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHover = idx === highlighted;
            return (
              <li
                key={opt.value}
                id={`ns-opt-${opt.value}`}
                role="option"
                aria-selected={isSelected}
                className={[
                  'ns-select-option',
                  opt.icon ? 'has-icon' : '',
                  isSelected ? 'is-selected' : '',
                  isHover ? 'is-highlighted' : '',
                ].join(' ')}
                onMouseEnter={() => setHighlighted(idx)}
                onMouseDown={e => {
                  e.preventDefault();
                  commit(opt.value);
                }}
              >
                {renderOptionContent(opt)}
                {isSelected && (
                  <Check size={13} strokeWidth={2.5} className="ns-select-check" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CustomSelect;
