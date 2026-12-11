"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Eye, EyeOff, Check, ArrowRight } from "lucide-react"
import { signUp } from "@/lib/auth"

export default function RegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    acceptTerms: true,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate password strength
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long")
      return
    }

    // Validate terms
    if (!formData.acceptTerms) {
      setError("Please accept the terms and conditions")
      return
    }

    setIsLoading(true)
    try {
      await signUp.email({
        email: formData.email,
        password: formData.password,
        name: `${formData.firstName} ${formData.lastName}`,
        fetchOptions: {
          onSuccess: () => {
            router.push('/onboarding')
          },
          onError: (ctx) => {
            setError(ctx.error.message || ctx.error.statusText || `Request failed (status ${ctx.response?.status ?? "no response"}). Check the site address settings on Convex.`)
            setIsLoading(false)
          }
        }
      });
    } catch (err: any) {
      console.error(err);
      console.error(err); setError('Could not reach the sign-up service. Please try again.')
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
          <h1 className="text-black text-4xl font-bold mb-2">Create an account</h1>
          <p className="text-gray-600 text-sm mb-8">
            Already have an account?{" "}
            <Link href="/login" className="text-black hover:text-gray-800 underline font-semibold">
              Log in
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
            {/* First Name and Last Name */}
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="First name"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
                required
                disabled={isLoading}
              />
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Last name"
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
                required
                disabled={isLoading}
              />
            </div>

            {/* Email */}
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
              required
              disabled={isLoading}
            />

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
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

            {/* Terms Checkbox */}
            <label className="flex items-center gap-3 cursor-pointer">
              <div className="relative flex-shrink-0">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-2 opacity-0 absolute cursor-pointer"
                  required
                  disabled={isLoading}
                />
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-200 ${formData.acceptTerms
                    ? 'bg-black border-black'
                    : 'bg-white border-gray-300'
                    }`}
                >
                  {formData.acceptTerms && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
              <span className="text-sm text-gray-600">
                I agree to the{" "}
                <Link href="/terms" className="text-black hover:text-gray-800 underline font-semibold">
                  Terms & Conditions
                </Link>
              </span>
            </label>

            {/* Create Account Button */}
            <button
              type="submit"
              className="w-full py-3.5 rounded-lg bg-black hover:bg-gray-900 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  Creating Account...
                </span>
              ) : (
                "Create account"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
