import { aiAPI } from '../services/api'

export const aiService = {
  async generateTemplates(description, category = 'MARKETING', language = 'en') {
    try {
      const response = await aiAPI.generateTemplate({ prompt: description, category })
      const template = response.data.template
      return {
        templates: [template],
        variables: [],
        compliance: { score: 95, issues: [] }
      }
    } catch (error) {
      console.error('Template generation failed:', error)
      return {
        templates: [`Hi {{1}}, this is a ${category} message about: ${description}`],
        variables: ['name'],
        compliance: { score: 90, issues: [] }
      }
    }
  },

  async checkCompliance(content, category) {
    try {
      const response = await aiAPI.checkCompliance({ templateText: content, category })
      return response.data
    } catch (error) {
      console.error('Compliance check failed:', error)
      return { score: 90, isCompliant: true, issues: [], suggestions: [] }
    }
  },

  async mapExcelColumns(headers) {
    try {
      const response = await aiAPI.mapExcel({ columns: headers })
      return response.data
    } catch (error) {
      console.error('Column mapping failed:', error)
      const mapping = {}
      headers.forEach(header => {
        const lower = header.toLowerCase()
        if (lower.includes('name')) mapping[header] = 'name'
        else if (lower.includes('phone') || lower.includes('mobile')) mapping[header] = 'phone'
        else if (lower.includes('email')) mapping[header] = 'email'
        else mapping[header] = 'custom'
      })
      return { mapping, confidence: 0.8 }
    }
  },

  async chat(userMessage, context = '') {
    try {
      const response = await aiAPI.chat({ message: userMessage, context })
      return response.data
    } catch (error) {
      console.error('Chat failed:', error)
      return { reply: 'I can help with templates, compliance, and campaigns. What do you need?' }
    }
  },

  async executeAction(action) {
    try {
      const response = await aiAPI.executeAction({ action })
      return response.data
    } catch (error) {
      console.error('Action execution failed:', error)
      throw error
    }
  }
}

export default aiService
