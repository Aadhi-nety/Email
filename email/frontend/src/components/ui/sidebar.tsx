import React from 'react'

export function SidebarProvider({ children }: { children: React.ReactNode }) { return <>{children}</> }
export function Sidebar({ children }: { children: React.ReactNode }) { return <aside>{children}</aside> }
export function SidebarContent({ children }: { children: React.ReactNode }) { return <div>{children}</div> }


