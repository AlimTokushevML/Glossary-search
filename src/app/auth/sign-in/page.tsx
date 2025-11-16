import SignIn from "@/components/Signin";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const Page = async () => {
   const session = await auth.api.getSession({
        headers: await headers(),
      });
    
      if (!!session) {
        redirect("/");
      }
    return (
<SignIn />
    )
}

export default Page