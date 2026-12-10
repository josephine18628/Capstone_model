"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"

const academicYears = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Graduate Student",
  "Postgraduate",
]

const majors = [
  "Computer Science",
  "Business Administration",
  "Computer Engineering",
  "Mechanical Engineering",
  "Mechatronics Engineering",
  "Electrical and Electronics Engineering",
  "Economics",
  "Management of Information Systems",
  "Law",
  "Biomedical Engineering",
]

export default function OnboardingPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    university: "",
    academicYear: "",
    major: "",
    additionalInfo: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const user = useQuery(api.users.viewer)
  const updateUser = useMutation(api.users.update)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate required fields
    if (!formData.university || !formData.academicYear || !formData.major) {
      setError("Please fill in all required fields")
      return
    }

    if (!user) {
      setError("Unable to get user information. Please try refreshing the page.")
      return
    }

    setIsLoading(true)
    try {
      // Create or update user profile
      await updateUser({
        university: formData.university,
        academic_year: formData.academicYear,
        major: formData.major,
        additional_info: formData.additionalInfo || undefined,
      })

      // Redirect to create-project page for first-time users
      router.push('/create-project')
    } catch (err: any) {
      setError(err.message || 'Onboarding failed')
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("") // Clear error when user types
  }

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
          <div className="text-center text-gray-600">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}} />
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg w-full max-w-2xl p-8 lg:p-12">
          {/* Header */}
          <div className="mb-8">
            {/* Logo and Brand */}
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-xl font-semibold text-black">Kowari</span>
            </Link>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg">
                {error}
              </div>
            )}

            {/* University Name */}
            <input
              type="text"
              value={formData.university}
              onChange={(e) => handleInputChange("university", e.target.value)}
              placeholder="University Name"
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors"
              required
              disabled={isLoading}
            />

            {/* Academic Year and Major */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Select
                  value={formData.academicYear}
                  onValueChange={(value) => handleInputChange("academicYear", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black focus:outline-none focus:border-black focus:bg-white transition-colors">
                    <SelectValue placeholder="Academic Year" />
                  </SelectTrigger>
                  <SelectContent className="!bg-white border-2 border-gray-200 rounded-lg shadow-lg z-50">
                    {academicYears.map((year) => (
                      <SelectItem key={year} value={year} className="text-black">
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="relative">
                <Select
                  value={formData.major}
                  onValueChange={(value) => handleInputChange("major", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black focus:outline-none focus:border-black focus:bg-white transition-colors">
                    <SelectValue placeholder="Major / Field of Study" />
                  </SelectTrigger>
                  <SelectContent className="!bg-white border-2 border-gray-200 rounded-lg shadow-lg z-50">
                    {majors.map((major) => (
                      <SelectItem key={major} value={major} className="text-black">
                        {major}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Information */}
            <textarea
              value={formData.additionalInfo}
              onChange={(e) => handleInputChange("additionalInfo", e.target.value)}
              placeholder="Additional Information (Optional)"
              rows={4}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-gray-50 text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:bg-white transition-colors resize-none"
              disabled={isLoading}
            />

            {/* Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-400 bg-[length:200%_100%] text-black font-semibold transition-all duration-500 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                disabled={isLoading}
                style={{
                  animation: 'gradient 3s ease infinite',
                }}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></span>
                    Saving...
                  </span>
                ) : (
                  "Complete Profile"
                )}
              </button>
            </div>
          </form>

          {/* Terms of Service */}
          <p className="text-center text-xs text-gray-500 mt-8">
            By completing your profile you are agreeing to the{" "}
            <Link href="/terms" className="text-black hover:underline font-semibold">
              Kowari Terms of Service
            </Link>
            .
          </p>
        </div>
      </div>
    </>
  )
}

