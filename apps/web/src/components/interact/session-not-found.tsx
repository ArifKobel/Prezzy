import { buttonVariants } from "@Prezzy/ui/components/button";
import { Heading } from "@/components/interact/heading";

export function SessionNotFound() {
  return (
    <div className="flex flex-col gap-6">
      <Heading title="Session not found" body="Check the code on the main screen and try again." />
      <a href="/interact" className={buttonVariants({ variant: "secondary", size: "lg", className: "w-full" })}>
        Enter another code
      </a>
    </div>
  );
}
