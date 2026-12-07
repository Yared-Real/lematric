"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Button from "@/components/custom/custom-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { routes } from "@/lib/routes";
import { useSession } from "@/modules/auth/hooks";
import { Home, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import React from "react";

type UserButtonProps = {
  className?: string;
};

// Allow user to sign-out
export const UserButton: React.FC<UserButtonProps> = ({ className }) => {
  const { user, isLoading, isAdmin } = useSession();

  if (isLoading) {
    return (
      <div className="size-8 rounded-full bg-muted animate-pulse border" />
    );
  }

  if (!user) {
    return (
      <Button variant="outline" size="sm" asChild>
        <Link href={routes.signIn}>Sign in</Link>
      </Button>
    );
  }

  const name: string = user.name || "User";
  const email: string = user.email || "";
  const image: string | undefined = user.image || undefined;

  const initials =
    name
      .split(" ")
      .map((part: string) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() ||
    email[0]?.toUpperCase() ||
    "U";

  const handleSignOut = async () => {
    await signOut({ redirectTo: routes.signIn });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "relative size-8 rounded-full p-0 overflow-hidden ring-offset-background transition-all hover:ring-2 hover:ring-ring/50 focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
        >
          <Avatar className="size-8">
            <AvatarImage
              src={image}
              alt={name}
              referrerPolicy="no-referrer"
            />
            <AvatarFallback className="bg-primary shadow-inner text-white! font-medium text-sm">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
        <DropdownMenuLabel className="font-normal text-foreground p-2">
          <div className="flex flex-col space-y-2">
            <div className="flex flex-col-reverse gap-2">
              <p className="text-sm font-semibold leading-none max-w-45 truncate">
                {email}
              </p>
            </div>
            {name && <p className="text-xs leading-none truncate">{name}</p>}
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={routes.profile} className="flex items-center gap-2">
              <UserRound />
              <span>Account settings</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={routes.dashboard} className="flex items-center gap-2">
              <LayoutDashboard />
              <span>Dashboard</span>
            </Link>
          </DropdownMenuItem>
          {isAdmin ? (
            <DropdownMenuItem asChild>
              <Link href={routes.admin} className="flex items-center gap-2">
                <Home />
                <span>Admin Portal</span>
              </Link>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={handleSignOut}
          className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserButton;
