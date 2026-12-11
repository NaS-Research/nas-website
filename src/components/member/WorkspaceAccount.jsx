'use client';

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import './workspace-account.css';

const AccountHosts = createContext(null);
const mobileQuery = '(max-width: 767px)';

function subscribeToMobile(notify) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

const readMobile = () => window.matchMedia(mobileQuery).matches;
const readServerMobile = () => false;

export function WorkspaceAccountProvider({ children }) {
  const [desktop, setDesktop] = useState(null);
  const [mobile, setMobile] = useState(null);
  return <AccountHosts.Provider value={{ desktop, mobile, setDesktop, setMobile }}>
    {children}
  </AccountHosts.Provider>;
}

export function WorkspaceAccountSlot({ mobile = false }) {
  const hosts = useContext(AccountHosts);
  if (!hosts) return null;
  return <div ref={mobile ? hosts.setMobile : hosts.setDesktop}
    className={mobile ? 'workspace-account-slot--mobile' : 'workspace-account-slot--desktop'} />;
}

function AccountDisclosure({ name, mobile, children }) {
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

  const words = typeof name === 'string' && !name.includes('@') ? name.match(/\p{L}+/gu) : null;
  const initials = words?.length
    ? Array.from(words[0])[0] + (words.length > 1 ? Array.from(words.at(-1))[0] : '')
    : 'A';

  return <details ref={disclosure} className="workspace-account">
    <summary ref={trigger} aria-label="Account" title={mobile ? undefined : 'Account'}>
      {mobile ? <>Account <span aria-hidden="true">›</span></> : <span aria-hidden="true">{initials}</span>}
    </summary>
    <div className="workspace-account__menu">{children}</div>
  </details>;
}

export default function WorkspaceAccount({ name, children }) {
  const hosts = useContext(AccountHosts);
  const mobile = useSyncExternalStore(subscribeToMobile, readMobile, readServerMobile);
  const host = mobile ? hosts?.mobile : hosts?.desktop;
  return host ? createPortal(<AccountDisclosure name={name} mobile={mobile}>{children}</AccountDisclosure>, host) : null;
}
