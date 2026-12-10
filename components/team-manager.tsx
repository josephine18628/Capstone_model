"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Users, Settings, UserPlus, Shield, Trash2, Mail } from "lucide-react"
import { useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { Id } from "@/convex/_generated/dataModel"

interface Member {
  user_id: string
  role: 'owner' | 'member' | 'helper' | 'viewer'
  status: string
  created_at: string
  invited_by: string
  users: {
    email: string
    full_name: string
  }
  permissions: string[]
  customPermissions: string[]
}

interface TeamManagerProps {
  projectId: Id<"projects">
  members: any[] // Using any for now to match what ProjectPage passes or strict Member[]
  currentUserId?: string
}

const PERMISSIONS = [
  { id: 'read_project', label: 'View Project', category: 'project' },
  { id: 'write_project', label: 'Edit Project', category: 'project' },
  { id: 'delete_project', label: 'Delete Project', category: 'project' },
  { id: 'read_documents', label: 'View Documents', category: 'documents' },
  { id: 'write_documents', label: 'Edit Documents', category: 'documents' },
  { id: 'delete_documents', label: 'Delete Documents', category: 'documents' },
  { id: 'read_tasks', label: 'View Tasks', category: 'tasks' },
  { id: 'write_tasks', label: 'Edit Tasks', category: 'tasks' },
  { id: 'delete_tasks', label: 'Delete Tasks', category: 'tasks' },
  { id: 'read_research', label: 'View Research', category: 'research' },
  { id: 'write_research', label: 'Create Research', category: 'research' },
  { id: 'delete_research', label: 'Delete Research', category: 'research' },
  { id: 'invite_members', label: 'Invite Members', category: 'team' },
  { id: 'manage_members', label: 'Manage Members', category: 'team' },
  { id: 'manage_permissions', label: 'Manage Permissions', category: 'team' }
]

const ROLES = [
  { value: 'owner', label: 'Owner', description: 'Full access to everything' },
  { value: 'member', label: 'Member', description: 'Can read and edit most content' },
  { value: 'helper', label: 'Helper', description: 'Limited editing access' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access' }
]

export default function TeamManager({ projectId, members = [], currentUserId }: TeamManagerProps) {
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [isPermissionsDialogOpen, setIsPermissionsDialogOpen] = useState(false)
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'member' | 'helper' | 'viewer'>('member')

  const inviteMemberMutation = useMutation(api.projects.inviteMember)
  const updateMemberRoleMutation = useMutation(api.projects.updateMemberRole)
  const removeMemberMutation = useMutation(api.projects.removeMember)

  const handleUpdateMemberRole = async (userId: Id<"users">, newRole: string) => {
    try {
      await updateMemberRoleMutation({
        projectId,
        userId,
        role: newRole
      })
    } catch (error) {
      alert('Failed to update role')
      console.error(error)
    }
  }

  const toggleCustomPermission = async (userId: string, permission: string, grant: boolean) => {
    console.log("Custom permissions update not yet implemented in backend", userId, permission, grant)
    alert("Custom permissions are not yet supported.")
  }

  const handleRemoveMember = async (userId: Id<"users">) => {
    if (!confirm('Are you sure you want to remove this member?')) return

    try {
      await removeMemberMutation({
        projectId,
        userId
      })
    } catch (error) {
      alert('Failed to remove member')
      console.error(error)
    }
  }

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) return

    try {
      await inviteMemberMutation({
        projectId,
        email: inviteEmail
        // role is not supported in inviteMember mutation yet based on convex/projects.ts, defaulting to 'member' or handled by backend?
        // Checking convex/projects.ts: inviteMember args: { projectId, email }. No role.
        // So we can't set role here. It probably defaults to 'member' or 'viewer'.
      })
      setInviteEmail('')
      setIsInviteDialogOpen(false)
      alert('Invitation sent!')
    } catch (error) {
      alert('Failed to send invitation: ' + (error as Error).message)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-800'
      case 'member': return 'bg-blue-100 text-blue-800'
      case 'helper': return 'bg-green-100 text-green-800'
      case 'viewer': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const canModifyMember = (member: any) => {
    return member.role !== 'owner'
  }

  if (!members) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Team Management</h3>
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="first.lastname@ashesi.edu.gh"
                />
              </div>
              {/* Role selection hidden as backend doesn't support it in invite yet */}
              {/* 
              <div>
                <label className="text-sm font-medium">Role</label>
                <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                  ...
                </Select>
              </div> 
              */}
              <div className="flex gap-2">
                <Button onClick={handleInviteMember} className="flex-1">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Invitation
                </Button>
                <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {members.map((member) => (
          <Card key={member.id || member.user_id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-800 rounded-full flex items-center justify-center text-white font-medium">
                    {member.name?.charAt(0) || member.email?.charAt(0) || '?'}
                  </div>
                  <div>
                    <div className="font-medium">{member.name || member.email}</div>
                    <div className="text-sm text-gray-500">{member.email}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getRoleColor(member.role)}>
                        {member.role}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {canModifyMember(member) && (
                    <>
                      <Dialog
                        open={isPermissionsDialogOpen && selectedMember?.id === member.id}
                        onOpenChange={(open) => {
                          setIsPermissionsDialogOpen(open)
                          if (open) setSelectedMember(member)
                          else setSelectedMember(null)
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Manage {member.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-6">
                            <div>
                              <label className="text-sm font-medium">Role</label>
                              <Select
                                value={member.role}
                                onValueChange={(value) => handleUpdateMemberRole(member.id as Id<"users">, value)}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {ROLES.filter(role => role.value !== 'owner').map((role) => (
                                    <SelectItem key={role.value} value={role.value}>
                                      <div>
                                        <div className="font-medium">{role.label}</div>
                                        <div className="text-sm text-gray-500">{role.description}</div>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveMember(member.id as Id<"users">)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
