import { useState } from "react";
import { Link } from "react-router-dom";
import { useReactiveVar } from "@apollo/client";
import { sessionNotice } from "../cache";
import { useForm, useLogAuth } from "../lib/hooks";
import { LOG_IN } from "../graphql/mutations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Login() {
  const [states, handlechange] = useForm({
    provider: "regular",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const { submit, loading } = useLogAuth(LOG_IN, states, setErrors);
  const notice = useReactiveVar(sessionNotice);

  const emailError =
    errors?.email?.isEmail || (typeof errors?.email === "string" && errors.email);
  const passwordError =
    errors?.password?.isLength ||
    (typeof errors?.password === "string" && errors.password);

  return (
    <div className="flex min-h-[calc(100vh-2rem)] items-center justify-center py-10">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="text-center">
          <Link to="/" className="mx-auto mb-2 flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
              C
            </span>
            <span className="text-lg font-bold tracking-tight">
              Career<span className="text-primary">Connect</span>
            </span>
          </Link>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>Log in to your account to continue</CardDescription>
        </CardHeader>

        <CardContent>
          {notice && (
            <p
              role="status"
              className="mb-5 rounded-lg border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-sm text-orange-800"
            >
              {notice}
            </p>
          )}
          <form className="flex flex-col gap-5" onSubmit={submit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={states.email}
                onChange={handlechange}
                placeholder="you@example.com"
                aria-invalid={errors?.email ? true : false}
              />
              {emailError && (
                <p className="text-xs text-destructive">{emailError}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={states.password}
                onChange={handlechange}
                placeholder="enter your password"
                aria-invalid={errors?.password ? true : false}
              />
              {passwordError && (
                <p className="text-xs text-destructive">{passwordError}</p>
              )}
            </div>

            <Button type="submit" className="mt-1 w-full" size="lg" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t [.border-t]:pt-5">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link className="font-semibold text-primary hover:underline" to="/regester">
              Sign up here
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export default Login;
