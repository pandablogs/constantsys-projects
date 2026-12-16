"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { getSavedListUrl } from "@/lib/projectsCache";

type BackToProjectsLinkProps = {
  className?: string;
  children?: ReactNode;
};

export function BackToProjectsLink({
  className,
  children = "← Back to projects",
}: BackToProjectsLinkProps) {
  const [href, setHref] = useState("/");

  useEffect(() => {
    setHref(getSavedListUrl());
  }, []);

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
