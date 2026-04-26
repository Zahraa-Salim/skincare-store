import React from 'react';
export function PlaceholderPage({ title }: {title: string;}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-brand-ivory pt-20">
      <div className="text-center">
        <h1 className="font-serif text-4xl text-brand-brown mb-4">{title}</h1>
        <p className="text-brand-taupe">
          This page is under construction for Phase 2.
        </p>
      </div>
    </div>);

}