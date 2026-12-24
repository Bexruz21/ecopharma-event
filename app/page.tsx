import { after } from "next/server";
import Home from "./home";
import { flush } from "@/lib/dispatch";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export default function Page() {
  after(() => flush());
  return <Home />;
}
