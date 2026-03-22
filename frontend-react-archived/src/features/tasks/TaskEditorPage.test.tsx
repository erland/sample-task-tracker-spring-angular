import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TaskEditorPage } from "./TaskEditorPage"
import { routerFutureFlags } from "../../app/routerFuture"

const navigateMock = vi.fn()
const fetchProjectsMock = vi.fn()
const fetchTaskMock = vi.fn()
const createTaskMock = vi.fn()
const updateTaskMock = vi.fn()

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom")
  return { ...actual, useNavigate: () => navigateMock }
})

vi.mock("../../api/client", () => ({
  fetchProjects: () => fetchProjectsMock(),
  fetchTask: (id: number) => fetchTaskMock(id),
  createTask: (request: unknown) => createTaskMock(request),
  updateTask: (id: number, request: unknown) => updateTaskMock(id, request),
}))

const projects = [
  { id: 1, version: 0, projectKey: "OPS-1", name: "Ops Portal", summary: "Ops summary", status: "ACTIVE", team: { id: 10, name: "Operations" }, details: { businessGoal: "Goal", budgetCode: "BG-1", riskClassification: "LOW", notes: null }, members: [{ id: 101, name: "Alice Andersson" }, { id: 102, name: "Bob Berg" }], tasks: [] },
  { id: 2, version: 0, projectKey: "ANA-1", name: "Analytics Hub", summary: "Analytics summary", status: "ACTIVE", team: { id: 20, name: "Analytics" }, details: { businessGoal: "Goal", budgetCode: "BG-2", riskClassification: "MEDIUM", notes: null }, members: [{ id: 201, name: "Carla Chen" }], tasks: [] },
]

describe("TaskEditorPage", () => {
  beforeEach(() => {
    navigateMock.mockReset()
    fetchProjectsMock.mockReset()
    fetchTaskMock.mockReset()
    createTaskMock.mockReset()
    updateTaskMock.mockReset()
    fetchProjectsMock.mockResolvedValue(projects)
    fetchTaskMock.mockResolvedValue(null)
  })

  function renderCreatePage() {
    return render(
      <MemoryRouter initialEntries={["/tasks/new"]} future={routerFutureFlags}>
        <Routes>
          <Route path="/tasks/:id" element={<TaskEditorPage />} />
        </Routes>
      </MemoryRouter>,
    )
  }

  it("updates assignee options when the selected project changes", async () => {
    renderCreatePage()
    await screen.findByRole("heading", { name: "Create task" })

    const assigneeSelect = screen.getByLabelText("Assignee") as HTMLSelectElement
    expect(screen.getByRole("option", { name: "Alice Andersson" })).toBeInTheDocument()
    expect(screen.getByRole("option", { name: "Bob Berg" })).toBeInTheDocument()
    expect(screen.queryByRole("option", { name: "Carla Chen" })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Project"), { target: { value: "2" } })

    await waitFor(() => expect(screen.getByRole("option", { name: "Carla Chen" })).toBeInTheDocument())
    expect(screen.queryByRole("option", { name: "Alice Andersson" })).not.toBeInTheDocument()
    expect(assigneeSelect.value).toBe("")
  })

  it("shows backend validation messages when task creation fails", async () => {
    createTaskMock.mockRejectedValue(new Error("Validation failed: title is required; assignee must be a project member"))

    renderCreatePage()
    await screen.findByRole("heading", { name: "Create task" })

    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "   " } })
    fireEvent.click(screen.getByRole("button", { name: "Create task" }))

    await screen.findByText("Could not save task")
    expect(screen.getByText("Validation failed: title is required; assignee must be a project member")).toBeInTheDocument()
    expect(navigateMock).not.toHaveBeenCalled()
  })
})
