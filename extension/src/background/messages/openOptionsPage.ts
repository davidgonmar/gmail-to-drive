import type { PlasmoMessaging } from "@plasmohq/messaging"

const handler: PlasmoMessaging.MessageHandler = (req, res) => {
  chrome.runtime.openOptionsPage()
  res.send({
    success: true
  })
}

export default handler
