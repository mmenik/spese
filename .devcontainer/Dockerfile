# Immagine di sviluppo per "spese" (Node/TypeScript, Firebase, Android via Capacitor)
ARG NODE_VERSION=24
FROM mcr.microsoft.com/devcontainers/typescript-node:${NODE_VERSION}-trixie

# Java 25 (Eclipse Temurin) serve agli emulatori Firebase (Firestore, Auth): firebase-tools richiede Java 25+
COPY --from=eclipse-temurin:25-jre /opt/java/openjdk /opt/java/openjdk
ENV JAVA_HOME=/opt/java/openjdk
ENV PATH="${JAVA_HOME}/bin:${PATH}"

# Firebase CLI
ARG FIREBASE_TOOLS_VERSION=latest
RUN npm install -g firebase-tools@${FIREBASE_TOOLS_VERSION} \
    && npm cache clean --force

# Cartelle persistite su volumi (login Firebase, cache emulatori, config Claude Code)
RUN mkdir -p /home/node/.config /home/node/.cache/firebase /home/node/.claude \
    && chown -R node:node /home/node/.config /home/node/.cache /home/node/.claude
