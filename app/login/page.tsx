"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Eye, EyeOff, ArrowRight } from "lucide-react"
import { signIn } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      await signIn.email({
        email,
        password,
        fetchOptions: {
          onSuccess: () => {
            router.push('/dashboard')
          },
          onError: (ctx) => {
            setError(ctx.error.message || ctx.error.statusText || `Request failed (status ${ctx.response?.status ?? "no response"}). Check the site address settings on Convex.`)
            setIsLoading(false)
          }
        }
      });
    } catch (err: any) {
      console.error(err); setError('Could not reach the sign-in service. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left Panel - Promotional Section */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/auth-pattern.png"
            alt="Background"
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Content */}
        <div className="relative z-10 w-full flex flex-col p-8">
          {/* Top Navigation */}
          <div className="flex items-center justify-end mb-auto">
            <Link
              href="/"
              className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white text-sm rounded-lg transition-colors flex items-center gap-2"
            >
              Back to website <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Promotional Text */}
          <div className="mt-auto mb-16 text-center">
            <h2 className="text-white text-3xl font-light tracking-wide">
              Transforming Ideas Into Exceptional Capstone Projects
            </h2>
          </div>
        </div>
      </div>

      {/* Right Panel - Form Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-12 bg-white">
        <div className="w-full max-w-md">
          {/* Title */}
          <h1 className="text-black text-4xl font-bold mb-2">Welcome back</h1>
          <p className="text-gray-600 text-sm mb-8">
            Don't have an account?{" "}
            <Link href="/register" className="text-black hover:text-gray-800 underline font-semibold">
              Sign up
            </Link>
          </p>

          {/* Error Message */}
          {error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError("")
              }}
              placeholder="Email"
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
              required
              disabled={isLoading}
            />

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError("")
                }}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-12 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link href="#" className="text-sm text-gray-600 hover:text-black hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-lg bg-black hover:bg-gray-900 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Signing In...
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
