// Slash commands typed in the chat box. Kick enforces the permissions; we report what it says.
const ROLES = { mod: "moderator", vip: "vip", og: "og" };
const LABEL = { moderator: "a moderator", vip: "a VIP", og: "an OG" };
export const COMMAND_HELP =
  "Commands: /clear, /ban user, /unban user, /timeout user minutes, /mod, /unmod, /vip, /unvip, /og, /unog, /user user";

const explain = (error) => {
  const status = error?.message?.match(/status code (\d+)/)?.[1];
  if (status === "401") return "your login expired. Sign in again.";
  if (status === "403") return "you don't have permission here.";
  if (status === "404") return "Kick couldn't find that user.";
  return status ? `Kick returned error ${status}.` : error?.message || "something went wrong.";
};

// Returns { openUser } to show a user card, otherwise { message } to print in chat.
export const runChatCommand = async (content, channel, actions) => {
  const [rawName = "", rawUser, rawMinutes] = content.slice(1).trim().split(/\s+/);
  const name = rawName.toLowerCase();
  const user = rawUser?.replace(/^@/, "");
  const role = ROLES[name.replace(/^un/, "")];
  const known = role || ["clear", "ban", "unban", "timeout", "user"].includes(name);

  if (!known) return { message: COMMAND_HELP };
  if (name !== "clear" && !user) return { message: `Usage: /${name} username${name === "timeout" ? " minutes" : ""}` };
  if (name === "user") return { openUser: user };

  const minutes = Number(rawMinutes ?? 5);
  if (name === "timeout" && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 10080)) {
    return { message: "Usage: /timeout username minutes (1 to 10080)" };
  }

  try {
    let result;
    let done;
    if (name === "clear") [result, done] = [await actions.getClearChatroom(channel), "Chat cleared."];
    else if (name === "ban") [result, done] = [await actions.getBanUser(channel, user), `Banned ${user}.`];
    else if (name === "unban") [result, done] = [await actions.getUnbanUser(channel, user), `Unbanned ${user}.`];
    else if (name === "timeout") {
      [result, done] = [await actions.getTimeoutUser(channel, user, minutes), `Timed out ${user} for ${minutes} min.`];
    } else {
      const add = !name.startsWith("un");
      result = await actions.setRole(channel, role, user, add);
      done = add ? `${user} is now ${LABEL[role]}.` : `${user} is no longer ${LABEL[role]}.`;
    }
    // The bridge answers null when nobody is signed in.
    return { message: result === null ? "Sign in to use commands." : done };
  } catch (error) {
    return { message: `/${name} failed: ${explain(error)}` };
  }
};
