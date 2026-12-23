'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { memberInitials } from '@/lib/member/presentation.mjs';
import './workspace-account.css';

const AccountHosts = createContext(null);
export function WorkspaceAccountProvider({ children }) {
  const [host, setHost] = useState(null);
  return <AccountHosts.Provider value={{ host, setHost }}>
    {children}
  </AccountHosts.Provider>;
}

export function WorkspaceAccountSlot() {
  const hosts = useContext(AccountHosts);
  return hosts ? <div ref={hosts.setHost} className="workspace-account-slot" /> : null;
}

export function AccountDisclosure({ initials, open, onOpenChange, children }) {
  const disclosure = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    function handlePointer(event) {
      if (disclosure.current?.open && !disclosure.current.contains(event.target)) {
        disclosure.current.open = false;
      }
    }

    function handleKey(event) {
      if (event.key !== 'Escape' || event.defaultPrevented || !disclosure.current?.open) return;
      event.preventDefault();
      disclosure.current.open = false;
      trigger.current?.focus();
    }

    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return <details ref={disclosure} className="workspace-account" open={open}
    onToggle={event=>onOpenChange?.(event.currentTarget.open)}
    onClick={event=>{
      if (event.target.closest('a[href]')) disclosure.current.open=false;
    }}>
    <summary ref={trigger} aria-label="Account">
      <span aria-hidden="true">{initials || <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="8" r="3" /><path d="M5 20v-1a7 7 0 0 1 14 0v1" />
      </svg>}</span>
    </summary>
    <div className="workspace-account__menu">{children}</div>
  </details>;
}

export default function WorkspaceAccount({ name, children }) {
  const hosts = useContext(AccountHosts);
  const initials = memberInitials({ user_metadata: { full_name: name } });
  return hosts?.host ? createPortal(<AccountDisclosure initials={initials}>{children}</AccountDisclosure>, hosts.host) : null;
}
